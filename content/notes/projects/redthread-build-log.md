---
title: RedThread build log
description: A reporting console where the scope validator, not the scanner, is the main character.
date: 2026-12-05
tags: [security, reporting, project-log]
---

RedThread began as a scanner and was more interesting once I removed the scanner from the centre. The useful artifact for a junior security role is not another wall of findings; it is a report that a reviewer can trust. That meant three things had to be true before collection: the engagement is authorized, the target is inside the allowlist, and the tool refuses public addresses by construction.

## Design choices

- **Fixture first.** The demo replays a recorded OWASP Juice Shop lab session so results are reproducible without Docker or Nmap.
- **Evidence contract.** Every finding has an ID, severity, CVSS, OWASP category, CWE, evidence, impact, remediation, and a verification step.
- **No exploitation.** The scan path is a non-destructive TCP connect probe; the tool does not automate attacks or credential guessing.
- **Report checklist.** The UI shows whether the report is complete, not just whether findings exist.

## What I would change

Add a signed scope document and change window, authenticated scanning, CVSS v4 vectors, and a diff between runs. For now, the refusal state is the feature: the tool can explain why it will not touch a target.

The project page is [RedThread](/work/redthread); the safety model is in `docs/threat-model.md`.
