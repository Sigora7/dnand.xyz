---
title: RedThread
description: A scope-aware, AI-assisted pentest reporting console for an authorized local lab.
date: 2026-12-05
tags: [security, pentesting, ai, python, project]
year: 2026
role: Solo
stack: [Python, FastAPI, Jinja2, PyYAML]
status: complete
featured: true
---

![RedThread dashboard](../attachments/redthread-dashboard.png)

**Scope in, evidence out.** RedThread is a reporting console for an authorized local lab: it validates the engagement scope, normalizes findings to OWASP/CWE/severity, and produces a remediation-ready report. The interesting part is not the scanner — it is the guardrails that make the tool refuse anything outside the lab.

## At a glance

| | |
|---|---|
| **Role** | Solo — design, detection, UI, report pipeline |
| **Stack** | Python, FastAPI, Jinja2, PyYAML, HTML/CSS |
| **Scope** | Authorized local OWASP Juice Shop lab; fixture replay for reproducibility |
| **Result** | 8 findings normalized, 6 OWASP categories, 6/6 report checklist |
| **Status** | v0.1, local demo ready |

## The problem

A pentest report is only useful if the reader can trust three things: the scope, the evidence, and the remediation. Most hobby “scanners” skip all three and produce a wall of alerts. RedThread starts from the opposite end: the scope file is the first and last thing the tool checks.

## Architecture

![RedThread architecture](../attachments/redthread-architecture.svg)

## What I built

- A scope validator that rejects public IPs, requires `authorized: true`, and checks allowlist/denylist CIDRs before any collection.
- A safe local fixture representing an OWASP Juice Shop lab session — no Docker or Nmap required for the demo.
- A normalizer that guarantees every finding has an ID, severity, CVSS, OWASP category, CWE, evidence, impact, remediation, and verification step.
- A report renderer (Markdown + HTML) and an audit log for every authorized run.
- A dark dashboard with severity counts, finding table, and report checklist.

## Results

| Check | Result |
|---|---|
| Findings normalized | 8 / 8 |
| OWASP categories | 6 |
| Report checklist | 6 / 6 |
| Scope refusal tests | Pass |
| Public-target rejection | Pass |

![Rendered report](../attachments/redthread-report.png)

## Guardrails

- Literal IPs only; public addresses are rejected.
- `denied_targets` includes `0.0.0.0/0`; the allowlist is checked after the public-IP refusal.
- No exploitation, credential attacks, or persistence.
- LLM output is advisory prose only; the deterministic report is always available.
- Every run writes an audit entry.

## Run it

```bash
python -m venv .venv
.venv\Scripts\pip install -e ".[dev]"
.venv\Scripts\uvicorn app.main:app --port 8091
```

Open the dashboard, click **Run authorized lab**, then **Open report**. The Markdown report is also available at `/report.md`.

## What I would change

- Add a signed scope document and a change-window field.
- Add authenticated scanning and manual validation for real engagements.
- Add CVSS v4 vectors and a report diff between runs.
- Replace the fixture with a containerized local lab when Docker is available.

> Portfolio lab only. No public targets, no exploitation automation, no credentials.
