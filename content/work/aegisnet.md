---
title: AegisNet
description: An AI-assisted network defense console that turns synthetic packet data into ranked, explainable incidents.
date: 2026-12-05
tags: [networking, security, ai, python, project]
year: 2026
role: Solo
stack: [Python, FastAPI, scikit-learn, SQLite, Chart.js]
status: complete
featured: true
---

![AegisNet detection dashboard](../attachments/aegisnet-demo.gif)

**From packets to a decision.** AegisNet replays packet/flow data, scores it with signature rules and two machine-learning detectors, correlates alerts into incidents, and explains the top contributing features with a MITRE ATT&CK mapping and a next-step runbook.

## At a glance

| | |
|---|---|
| **Role** | Solo — data generation, detection, API, UI, evaluation |
| **Stack** | Python, FastAPI, scikit-learn, SQLite, Chart.js |
| **Benchmark** | 903 held-out flows / 57 unseen scenarios; synthetic replay only |
| **Result** | Fusion precision **91.3%**, recall **100%**, F1 **95.5%**, FPR **3.9%** |
| **Status** | v0.1, local demo ready |

## The problem

A network monitor that only says “anomaly” is not useful to a Tier-1 analyst. The useful artifact is a **ranked incident with evidence**: what happened, which flows contributed, what technique it maps to, and what to check next. AegisNet is built around that output.

## Architecture

![AegisNet architecture](../attachments/aegisnet-architecture.svg)

## Detection pipeline

1. **Replay** — a deterministic synthetic generator creates benign browsing, DNS, NTP, monitoring, backup, video, SaaS, and update traffic, plus port scans, DNS tunnelling, HTTPS beaconing, and exfiltration.
2. **Features** — 31 flow-level features: duration, bytes/packets, inter-arrival statistics, DNS length/entropy, TLS SNI, destination novelty, and port behaviour.
3. **Detectors** — five signature rules, a benign-only IsolationForest, and a supervised RandomForest trained on synthetic labels.
4. **Fusion** — alerts are ranked and deduplicated; an IsolationForest score alone is not promoted to an incident without corroboration.
5. **Correlation** — related alerts group into incidents by source, destination, technique, and time window.
6. **Explanation** — top features, MITRE ATT&CK family, and a deterministic triage narrative; an optional LLM can rewrite the prose.

## Results

Measured on a **grouped** hold-out split: every flow from a scenario is entirely in train or test, so the model cannot memorise a campaign’s hosts, destinations, or timing.

| Detector | Precision | Recall | F1 | False-positive rate |
|---|---:|---:|---:|---:|
| Signature heuristics | 93.0% | 100% | 96.4% | 3.1% |
| IsolationForest | 78.6% | 8.3% | 15.1% | 0.9% |
| RandomForest | 100% | 99.6% | 99.8% | 0.0% |
| **AegisNet fusion** | **91.3%** | **100%** | **95.5%** | **3.9%** |

Incident level: **10 incidents**, precision **0.800**, recall by attack scenario **1.000**. Per-family fusion recall is 100% for port scan, DNS tunnel, beaconing, and exfiltration.

The honest caveat: the RandomForest is near-ceiling because the synthetic families are separable by design. The interesting number is the fusion result and the incident-level precision, where hard benign cases (partner uploads, hashed-ID DNS telemetry) force a real trade-off.

## Guardrails

- Synthetic/offline data only; no live capture and no public targets.
- Alert promotion requires corroboration; a lone anomaly is not an incident.
- Every incident carries evidence and a runbook step, not just a score.
- The dashboard says “local demo” and shows the synthetic benchmark in context.

## Run it

```bash
cd projects/aegisnet
make setup
make demo        # http://127.0.0.1:8000
make test
make eval
```

Windows equivalent:

```powershell
..\..\.venv\Scripts\python.exe -m pip install -e ".[dev]"
..\..\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

## What I would change

- Add a live Zeek/Suricata adapter behind an explicit lab-only switch.
- Evaluate on a public IDS dataset to test the fusion outside the synthetic distribution.
- Add analyst feedback labels and a precision/recall drift dashboard.
- Add a packet-level drilldown from an incident to the contributing flows.

> Portfolio lab: synthetic traffic, local-only, no public-target capture.
