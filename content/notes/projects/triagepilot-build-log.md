---
title: TriagePilot build log
description: Why the helpdesk copilot redacts before inference and why the approval state machine is the product.
date: 2026-12-05
tags: [it-support, ai, project-log]
---

TriagePilot started as a ticket classifier and became a lesson in **where the model should not be trusted**. The classifier alone reached 56% category accuracy on the grouped hold-out split. Adding the categories of the retrieved runbooks as a prior raised it to 84% — the retrieval and the explanation were doing real work, not decoration.

## Two decisions that mattered

1. **Redact before inference.** Emails, phones, IPs, employee IDs, and context names are replaced before the classifier, retriever, or draft generator sees the ticket. The AI view only ever sees placeholders.
2. **No send button.** A reviewer edits, rejects with a reason, or approves; the approval records reviewer identity, timestamp, edits, and an immutable event. The state machine is the product.

## The honest caveat

The corpus is synthetic and template-generated. The 84% category score and near-ceiling PII recall describe this distribution, not production. The next step is sanitized real ticket families and a ServiceNow/Jira read-only adapter.

The project page is [TriagePilot](/work/triagepilot); the evaluation is reproducible with `make eval`.
