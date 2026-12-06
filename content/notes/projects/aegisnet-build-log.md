---
title: AegisNet build log
description: What changed between the first detector and the incident console — leakage, fusion, and the precision trade-off.
date: 2026-12-05
tags: [networking, security, ai, project-log]
---

The first version of AegisNet was a classifier with a random train/test split. It looked excellent and was almost meaningless: flows from the same synthetic campaign appeared in both halves, so the model could memorise a scenario’s hosts and timing. The fix was a **group split by `scenario_id`** — every flow from a campaign is entirely in train or test. Test F1 dropped, and the result became something I could defend.

## The interesting failure

Signature rules caught every synthetic attack family, but they also fired on sanctioned partner uploads and hashed-ID DNS telemetry. A lone IsolationForest anomaly was not enough to promote an incident; the fusion layer requires corroboration. Incident precision landed at **0.800** while scenario recall stayed at **1.000** — a deliberate trade: fewer, ranked incidents with evidence instead of a wall of alerts.

## What I would do next

- Add a live Zeek/Suricata adapter behind an explicit lab-only switch.
- Test the fusion on a public IDS dataset, not only the generator’s distribution.
- Add analyst feedback labels and a drift dashboard.

The project page is [AegisNet](/work/aegisnet); the evaluation is in `docs/evaluation.md` in the repo.
