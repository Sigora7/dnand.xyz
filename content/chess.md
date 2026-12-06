---
title: Chess
description: A running record of Chess.com rating, openings, study, and what changed.
date: 2026-12-06
tags: [chess, log]
---

Chess is the other place where I practice making decisions with incomplete information. This page is a log, not a highlight reel: rating progression, what I’m studying, and the games that changed the plan.

## Current record

<!-- chess:start -->
<div class="chess-dashboard">
<p class="chess-status">Chess.com · <a href="https://www.chess.com/member/SigoraSeven">@SigoraSeven</a> · updated 2026-12-06</p>
<div class="chess-ratings">
<div class="chess-rating"><span>Rapid</span><b>1608</b><small>best 1677 · 88W 49L 9D</small></div>
<div class="chess-rating"><span>Blitz</span><b>1583</b><small>best 1639 · 234W 194L 22D</small></div>
<div class="chess-rating"><span>Bullet</span><b>1360</b><small>best 1541 · 1362W 1550L 89D</small></div>
<div class="chess-rating"><span>Daily</span><b>—</b><small></small></div>
</div>
<p class="chess-extra">tactics peak 2134 · puzzle rush 27/30</p>
</div>

![Rating progression chart for rapid, blitz, and bullet on Chess.com.](./attachments/chess-progression.svg)
<!-- chess:end -->

## Progression log

| Date | Control | Rating | Games | Note |
|---|---|---|---:|---|
| 2026-12-06 | Rapid | 1608 | 146 | Baseline after reactivation; best 1677. |
| 2026-12-06 | Blitz | 1583 | 450 | Baseline after reactivation; best 1639. |
| 2026-12-06 | Bullet | 1360 | 3001 | Baseline after reactivation; best 1541. |
|  |  |  |  |  |

## What I’m studying

- **Less bullet, more classical.** Bullet rewards a kind of speed I do not want to train right now. Rapid and longer games make the mistakes legible.
- **Opening discipline.** A small repertoire, played from understanding rather than memory; review the first ten moves after each game.
- **Endgame conversion.** The part of the game that most resembles debugging: fewer pieces, clearer dependencies, no place to hide.
- **Analysis habit.** One annotated game is worth more than ten unexamined wins.

## How this page updates

The ratings and progression chart are generated from the public [Chess.com API](https://www.chess.com/news/view/published-data-api) with `python scripts/fetch_chess.py`. The manual log is for the things the API cannot see: openings, study themes, and what changed. No private account data is used.
