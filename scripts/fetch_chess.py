#!/usr/bin/env python3
"""Refresh the public Chess.com snapshot and progression chart for content/chess.md.

Run from the site repository root:
    python scripts/fetch_chess.py

Uses only public Chess.com API data. No credentials, no private account access.
Transient API failures are retried with backoff; a persistent outage keeps
the previous published snapshot instead of replacing it with an empty chart.
"""

from __future__ import annotations

import datetime as dt
import email.utils
import json
import random
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

USERNAME = "SigoraSeven"
DISPLAY_USERNAME = "***********"
API = "https://api.chess.com/pub/player/sigoraseven"
ROOT = Path(__file__).resolve().parents[1]
CHESS_MD = ROOT / "content" / "chess.md"
SVG_OUT = ROOT / "content" / "attachments" / "chess-progression.svg"
JSON_OUT = ROOT / "content" / "data" / "chess.json"
CONTROLS = ("rapid", "blitz", "bullet", "daily")
COLORS = {"rapid": "#284c98", "blitz": "#c2571f", "bullet": "#77716a", "daily": "#a89f92"}

# Chess.com asks API clients to identify themselves with contact details so
# temporary edge blocks can be investigated. Its endpoint data refreshes at
# most every 12 hours, so this hourly crawl stays intentionally small.
USER_AGENT = (
    "dnand.xyz-chess-refresh/1.0 "
    "(username: sigoraseven; contact: hello@dnand.xyz)"
)
MAX_ATTEMPTS = 6
BASE_RETRY_DELAY = 2.0
MAX_RETRY_DELAY = 60.0
MIN_REQUEST_INTERVAL = 0.35
RETRYABLE_STATUS = {408, 425, 429, 500, 502, 503, 504}
_last_request_at = 0.0


def _wait_for_request_slot() -> None:
    """Keep requests serial and spaced instead of bursting the endpoint."""
    global _last_request_at
    remaining = MIN_REQUEST_INTERVAL - (time.monotonic() - _last_request_at)
    if remaining > 0:
        time.sleep(remaining)
    _last_request_at = time.monotonic()


def _retry_after(headers) -> float | None:
    """Read both forms of Retry-After: delay-seconds and an HTTP date."""
    value = headers.get("Retry-After") if headers else None
    if not value:
        return None
    try:
        return max(0.0, float(value))
    except ValueError:
        try:
            when = email.utils.parsedate_to_datetime(value)
        except (TypeError, ValueError):
            return None
        if when.tzinfo is None:
            when = when.replace(tzinfo=dt.UTC)
        return max(0.0, (when - dt.datetime.now(dt.UTC)).total_seconds())


def _retry_delay(attempt: int, retry_after: float | None) -> float:
    if retry_after is not None:
        return min(MAX_RETRY_DELAY, retry_after) + random.random()
    return min(MAX_RETRY_DELAY, BASE_RETRY_DELAY * (2 ** (attempt - 1))) + random.random()


def get_json(url: str) -> dict:
    last_error: Exception | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        _wait_for_request_slot()
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in RETRYABLE_STATUS:
                raise
            retry_after = _retry_after(exc.headers)
            exc.close()
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as exc:
            last_error = exc
            retry_after = None

        if attempt == MAX_ATTEMPTS:
            break
        delay = _retry_delay(attempt, retry_after)
        print(
            f"Chess.com request temporarily failed ({last_error}); "
            f"retrying in {delay:.1f}s (attempt {attempt}/{MAX_ATTEMPTS})",
            file=sys.stderr,
        )
        time.sleep(delay)

    raise RuntimeError(f"Chess.com request failed after {MAX_ATTEMPTS} attempts: {url}") from last_error


def fmt_date(timestamp: int | None) -> str:
    if not timestamp:
        return "—"
    return dt.datetime.fromtimestamp(timestamp, dt.UTC).strftime("%Y-%m-%d")


def build_svg(series: dict[str, list[tuple[int, int]]]) -> str:
    width, height = 760, 280
    left, right, top, bottom = 48, 18, 24, 38
    all_points = [point for points in series.values() for point in points]
    if not all_points:
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">'
            f'<text x="{left}" y="{height / 2}" fill="#6b766d" font-family="monospace" '
            f'font-size="12">No public games in the selected window.</text></svg>'
        )

    times = [point[0] for point in all_points]
    ratings = [point[1] for point in all_points]
    t_min, t_max = min(times), max(times)
    r_min, r_max = min(ratings) - 30, max(ratings) + 30
    t_span = max(1, t_max - t_min)
    r_span = max(1, r_max - r_min)

    def x(t: int) -> float:
        return left + (t - t_min) / t_span * (width - left - right)

    def y(r: int) -> float:
        return top + (r_max - r) / r_span * (height - top - bottom)

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" '
        'aria-label="Chess rating progression">',
        f'<rect width="{width}" height="{height}" fill="transparent"/>',
    ]
    for index in range(5):
        rating = int(r_min + (r_span / 4) * index)
        py = y(rating)
        parts.append(
            f'<line x1="{left}" x2="{width - right}" y1="{py:.1f}" y2="{py:.1f}" '
            f'stroke="#d9ded6" stroke-width="1"/>'
        )
        parts.append(
            f'<text x="{left - 8}" y="{py + 4:.1f}" text-anchor="end" fill="#6b766d" '
            f'font-family="monospace" font-size="10">{rating}</text>'
        )

    for control in CONTROLS:
        points = series.get(control, [])
        if len(points) < 2:
            continue
        coords = " ".join(f"{x(t):.1f},{y(r):.1f}" for t, r in points)
        parts.append(
            f'<polyline points="{coords}" fill="none" stroke="{COLORS[control]}" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>'
        )
        end_t, end_r = points[-1]
        parts.append(f'<circle cx="{x(end_t):.1f}" cy="{y(end_r):.1f}" r="3" fill="{COLORS[control]}"/>')

    start = dt.datetime.fromtimestamp(t_min, dt.UTC).strftime("%b %Y")
    end = dt.datetime.fromtimestamp(t_max, dt.UTC).strftime("%b %Y")
    parts.append(
        f'<text x="{left}" y="{height - 10}" fill="#6b766d" font-family="monospace" '
        f'font-size="10">{start}</text>'
    )
    parts.append(
        f'<text x="{width - right}" y="{height - 10}" text-anchor="end" fill="#6b766d" '
        f'font-family="monospace" font-size="10">{end}</text>'
    )
    legend_x = left
    for control in CONTROLS:
        if not series.get(control):
            continue
        parts.append(
            f'<line x1="{legend_x}" x2="{legend_x + 16}" y1="14" y2="14" '
            f'stroke="{COLORS[control]}" stroke-width="2"/>'
        )
        parts.append(
            f'<text x="{legend_x + 21}" y="17" fill="#6b766d" font-family="monospace" '
            f'font-size="10">{control}</text>'
        )
        legend_x += 95
    parts.append("</svg>")
    return "".join(parts)


def rating_block(stats: dict) -> str:
    lines = ['<div class="chess-dashboard">']
    last_seen = stats.get("last_online")
    lines.append(
        f'<p class="chess-status">Chess.com · <a href="https://www.chess.com/member/{USERNAME}" target="_blank" rel="noreferrer">{DISPLAY_USERNAME}</a>'
        f' <span class="chess-updated">updated {dt.datetime.now(dt.UTC).strftime("%Y-%m-%d %H:%M UTC")}</span></p>'
    )
    lines.append('<div class="chess-ratings">')
    for control in CONTROLS:
        block = stats.get("chess_" + control, {})
        last = block.get("last", {}).get("rating")
        best = block.get("best", {}).get("rating")
        record = block.get("record", {})
        small = []
        if best:
            small.append(f"best {best}")
        if record:
            small.append(f'{record.get("win", 0)}W {record.get("loss", 0)}L {record.get("draw", 0)}D')
        lines.append(
            f'<div class="chess-rating"><span>{control.title()}</span>'
            f'<b>{last if last else "—"}</b><small>{" · ".join(small)}</small></div>'
        )
    lines.append("</div>")
    tactics = stats.get("tactics", {}).get("highest", {}).get("rating")
    rush = stats.get("puzzle_rush", {}).get("best", {})
    extra = []
    if tactics:
        extra.append(f"tactics peak {tactics}")
    if rush.get("score"):
        extra.append(f'puzzle rush {rush["score"]}/{rush.get("total_attempts", 30)}')
    if extra:
        lines.append(f'<p class="chess-extra">{" · ".join(extra)}</p>')
    lines.append("</div>")
    lines.append("")
    lines.append(
        "![Rating progression chart for rapid, blitz, and bullet on Chess.com.]"
        "(./attachments/chess-progression.svg)"
    )
    return "\n".join(lines)


def load_previous_series() -> dict[str, list[tuple[int, int]]]:
    try:
        payload = json.loads(JSON_OUT.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    raw_series = payload.get("series") if isinstance(payload, dict) else {}
    result: dict[str, list[tuple[int, int]]] = {control: [] for control in CONTROLS}
    if not isinstance(raw_series, dict):
        return result
    for control in CONTROLS:
        for point in raw_series.get(control, []):
            if not isinstance(point, (list, tuple)) or len(point) < 2:
                continue
            try:
                result[control].append((int(point[0]), int(point[1])))
            except (TypeError, ValueError):
                continue
    return result


def merge_series(
    previous: dict[str, list[tuple[int, int]]],
    fetched: dict[str, list[tuple[int, int]]],
) -> dict[str, list[list[int]]]:
    """Merge freshly fetched points over the previous snapshot.

    A partial archive outage must not erase the existing chart. Fresh points
    win when the same timestamp appears in both copies.
    """
    merged: dict[str, list[list[int]]] = {}
    for control in CONTROLS:
        by_timestamp = dict(previous.get(control, []))
        by_timestamp.update(dict(fetched.get(control, [])))
        merged[control] = [
            [timestamp, by_timestamp[timestamp]] for timestamp in sorted(by_timestamp)
        ]
    return merged


def main() -> None:
    previous_series = load_previous_series()

    # A temporary Chess.com outage should not turn the whole hourly job red.
    # Keep the last good snapshot and let the next run try again.
    try:
        stats = get_json(f"{API}/stats")
    except Exception as exc:
        print(
            f"WARNING: could not fetch Chess.com stats after retries: {exc}; "
            "keeping the previous snapshot.",
            file=sys.stderr,
        )
        return
    if not isinstance(stats, dict) or not any(
        isinstance(key, str) and key.startswith("chess_") for key in stats
    ):
        print(
            "WARNING: Chess.com returned no recognised chess stats; "
            "keeping the previous snapshot.",
            file=sys.stderr,
        )
        return

    try:
        archives_payload = get_json(f"{API}/games/archives")
        archives = archives_payload.get("archives", []) if isinstance(archives_payload, dict) else []
        if not isinstance(archives, list):
            archives = []
    except Exception as exc:
        print(
            f"WARNING: could not fetch Chess.com archive index: {exc}; "
            "keeping the previous chart series.",
            file=sys.stderr,
        )
        archives = []

    fetched_series: dict[str, list[tuple[int, int]]] = {control: [] for control in CONTROLS}
    by_day: dict[tuple[str, str], tuple[int, int]] = {}

    for month_url in archives[-8:]:
        try:
            payload = get_json(month_url)
            games = payload.get("games", []) if isinstance(payload, dict) else []
        except Exception as exc:
            print(
                f"WARNING: could not fetch archive {month_url}: {exc}; "
                "continuing with available games.",
                file=sys.stderr,
            )
            continue
        for game in games:
            time_class = game.get("time_class")
            if time_class not in fetched_series:
                continue
            for side in ("white", "black"):
                player = game.get(side) or {}
                if (player.get("username") or "").lower() != USERNAME.lower():
                    continue
                rating = player.get("rating")
                end_time = game.get("end_time")
                if not rating or not end_time:
                    continue
                day = dt.datetime.fromtimestamp(end_time, dt.UTC).strftime("%Y-%m-%d")
                by_day[(time_class, day)] = (end_time, rating)

    for (control, _day), point in sorted(by_day.items(), key=lambda item: item[1][0]):
        fetched_series[control].append(point)

    series = merge_series(previous_series, fetched_series)

    SVG_OUT.parent.mkdir(parents=True, exist_ok=True)
    SVG_OUT.write_text(build_svg(series), encoding="utf-8")
    JSON_OUT.parent.mkdir(parents=True, exist_ok=True)
    JSON_OUT.write_text(
        json.dumps({"username": DISPLAY_USERNAME, "stats": stats, "series": series}, indent=2),
        encoding="utf-8",
    )

    text = CHESS_MD.read_text(encoding="utf-8")
    replacement = f"<!-- chess:start -->\n{rating_block(stats)}\n<!-- chess:end -->"
    updated, count = re.subn(
        r"<!-- chess:start -->.*?<!-- chess:end -->", replacement, text, flags=re.S
    )
    if count != 1:
        raise SystemExit("chess markers not found in content/chess.md")
    CHESS_MD.write_text(updated, encoding="utf-8")
    print(f"updated {CHESS_MD} and {SVG_OUT}")


if __name__ == "__main__":
    main()
