---
title: Chess
description: A running record of Chess.com rating, openings, study, and what changed.
date: 2026-12-06
tags: [chess, log]
---

Chess is the other place where I practice making decisions with incomplete information. This page is a log, not a highlight reel: rating progression, what I’m studying, and the games that changed the plan.

## Current record

<div class="chess-dashboard" id="chess-dashboard" data-username="sigora7">
  <p class="chess-status" data-chess-status>Connecting to Chess.com…</p>
  <div class="chess-ratings" aria-live="polite">
    <div class="chess-rating"><span>Rapid</span><b data-rating="rapid">—</b><small data-best="rapid"></small></div>
    <div class="chess-rating"><span>Blitz</span><b data-rating="blitz">—</b><small data-best="blitz"></small></div>
    <div class="chess-rating"><span>Bullet</span><b data-rating="bullet">—</b><small data-best="bullet"></small></div>
    <div class="chess-rating"><span>Daily</span><b data-rating="daily">—</b><small data-best="daily"></small></div>
  </div>
  <div class="chess-chart-wrap">
    <svg class="chess-chart" viewBox="0 0 600 180" role="img" aria-label="Rating progression chart"></svg>
    <p class="chess-chart-note" data-chess-chart-note>Rating progression appears once the account is public and has recent games.</p>
  </div>
</div>
<script src="/static/chess.js" defer></script>

## Progression log

| Date | Control | Rating | Games | Note |
|---|---|---|---:|---|
| 2026-12-06 | — | — | — | Account reactivation pending; first entry after calibration. |
|  |  |  |  |  |
|  |  |  |  |  |

## What I’m studying

- **Less bullet, more classical.** Bullet rewards a kind of speed I do not want to train right now. Rapid and longer games make the mistakes legible.
- **Opening discipline.** A small repertoire, played from understanding rather than memory; review the first ten moves after each game.
- **Endgame conversion.** The part of the game that most resembles debugging: fewer pieces, clearer dependencies, no place to hide.
- **Analysis habit.** One annotated game is worth more than ten unexamined wins.

## How this page updates

The ratings and chart are pulled from the public [Chess.com API](https://www.chess.com/news/view/published-data-api) for `@sigora7` at page load. When the account is inactive or private, the page says so and the manual log below remains the source of truth. No private account data is used.
