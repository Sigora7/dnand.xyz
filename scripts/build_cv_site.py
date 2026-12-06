#!/usr/bin/env python3
"""Build the standalone cv.dnand.xyz page from content/cv.md."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "content" / "cv.md"
OUT = ROOT / "cv-site" / "index.html"

TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>David Nnanna | CV</title>
<meta name="description" content="David Nnanna, computer science graduate in Raleigh, North Carolina. IT support, network operations, and applied AI."/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel="stylesheet"/>
<link rel="stylesheet" href="./styles.css"/>
</head>
<body>
<main class="cv-body">
<a class="cv-home" href="https://dnand.xyz">dnand.xyz</a>
{body}
<footer class="cv-footer">© 2026 David Nnanna</footer>
</main>
</body>
</html>
"""


def main() -> None:
    markdown = SOURCE.read_text(encoding="utf-8")
    start = markdown.index('<div class="cv-page">')
    end = markdown.index("[Download PDF]")
    body = markdown[start:end].strip()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(TEMPLATE.format(body=body), encoding="utf-8")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
