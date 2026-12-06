---
title: TriagePilot
description: A local-first Tier-1 helpdesk copilot that classifies, retrieves cited runbooks, redacts PII, and drafts a reply for human approval.
date: 2026-12-05
tags: [ai, it-support, helpdesk, python, project]
year: 2026
role: Solo
stack: [Python, FastAPI, scikit-learn, SQLite, Jinja2, HTMX]
status: complete
featured: true
---

![TriagePilot ticket queue](../attachments/triagepilot-dashboard.png)

**A helpdesk copilot that knows when to stop.** TriagePilot triages a ticket, cites the runbook steps it used, redacts PII before any model sees the text, and drafts a reply for a human reviewer. There is no send button and no outbound messaging code.

## At a glance

| | |
|---|---|
| **Role** | Solo — product, ML pipeline, UI, evaluation |
| **Stack** | Python, FastAPI, scikit-learn, SQLite, Jinja2/HTMX |
| **Dataset** | 200 synthetic tickets, 8 categories, 27 runbooks |
| **Result** | 84.0% category accuracy / 83.6% macro F1; 90% hit@3 retrieval |
| **Status** | v0.1, local demo ready |

## The problem

Tier-1 support is full of repeated patterns, but a generic chatbot is the wrong tool: it invents steps, leaks ticket text to an API, and has no accountability. TriagePilot is built around the opposite constraints — **local-first, cited, redacted, and human-approved.**

## Architecture

![TriagePilot architecture](../attachments/triagepilot-architecture.svg)

## What I built

- **PII redaction before inference:** emails, phones, IPs, employee IDs, and context names become placeholders before classification or drafting.
- **Hybrid triage:** TF-IDF + logistic regression predicts category and priority; the top-3 runbook categories provide a retrieval prior.
- **Cited runbooks:** 27 local runbooks with `[KB-…]` citations, steps, owner team, and escalation path.
- **Deterministic draft:** a template built from the cited steps; an optional local LLM adapter falls back to the template on any failure.
- **Approval state machine:** `new → pending_review → approved / rejected`, with reviewer identity, edit history, rejection reason, and an audit trail.
- **Evaluation page:** metrics render from `artifacts/metrics.json`, not hard-coded copy.

## Triage in the UI

![TriagePilot ticket detail](../attachments/triagepilot-ticket.png)

## Results

| Task | Metric | Result | Baseline |
|---|---|---:|---:|
| Category | Accuracy | **84.0%** | 14.0% majority |
| Category | Macro F1 | **83.6%** | — |
| Category (classifier only) | Accuracy / macro F1 | 56.0% / 55.2% | — |
| Priority | Accuracy | **90.0%** | 38.0% majority |
| Priority | Macro F1 | **84.8%** | — |
| KB retrieval | hit@3 | **90.0%** | 11.1% random |
| PII redaction | Tickets fully redacted | **50 / 50** | — |
| Latency | Mean triage pass | **5.7 ms** | — |

The split is a stratified **grouped** hold-out: entire ticket-template families are held out, so test wording is never seen in training. The honest caveat is in the README: these are synthetic tickets, and the near-ceiling PII recall describes this distribution, not production.

![TriagePilot evaluation page](../attachments/triagepilot-evaluation.png)

## Human in the loop

![Approved ticket](../attachments/triagepilot-approved.png)

Nothing sends automatically. A reviewer can edit the suggestion, reject it with a reason, or approve it; the approval records the reviewer, timestamp, and an immutable event. That is the product, not a checkbox.

## Run it

```bash
cd projects/triagepilot
make setup
make demo        # http://127.0.0.1:8000/queue
make test
make eval
```

Windows equivalent:

```powershell
..\..\.venv\Scripts\python.exe -m pip install -e ".[dev]"
..\..\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

## What I would change

- Replace the template corpus with sanitized real ticket families and re-evaluate.
- Add a ServiceNow/Jira connector behind an explicit read-only adapter.
- Add reviewer-feedback retraining and a drift dashboard.
- Add a semantic retriever once the runbook set is large enough to justify it.

> Local-first, synthetic data, no auto-send. The repo is GitHub-ready; the repository link will be added when the GitHub handle is confirmed.
