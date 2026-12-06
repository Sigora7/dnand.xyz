---
title: BGP Route Hijack Lab
description: Announcing a more specific prefix into a four-AS topology and watching the control plane rewrite everyone's best path.
date: 2026-11-20
tags: [networking, bgp, routing, lab]
year: 2026
role: Solo
stack: [FRRouting, Wireshark, Linux]
status: archived
unlisted: true
---

**Question:** when two routes to the same destination disagree, what does BGP actually prefer — and how little does it take to change everyone’s mind?

## Topology

A four-AS lab, all routers in FRRouting containers:

```mermaid
flowchart LR
  A[AS 64512<br/>origin] --- B[AS 64513<br/>transit]
  B --- C[AS 64514<br/>transit]
  C --- D[AS 64515<br/>observer]
  A -. hijack announcement .-> D
```

- AS 64512 originates `203.0.113.0/24`.
- AS 64513 and AS 64514 provide transit.
- AS 64515 is the observer; its best path is the thing under test.
- A rogue speaker in AS 64515 announces `203.0.113.0/25` — a more specific prefix.

## What I changed

1. Established baseline reachability and captured `show ip bgp` on the observer.
2. Announced the `/25` from a second speaker without withdrawing the legitimate `/24`.
3. Watched the observer’s RIB and FIB, then the return path.
4. Repeated with `LOCAL_PREF`, `AS_PATH` prepending, and a community-based policy to see which knob moved first.

## What to look for

- **Longest prefix wins before any path attribute matters.** The `/25` is selected for the half of the address space it covers even though the path is worse by every other metric.
- **The control plane is not the data plane.** The RIB changes immediately; the FIB and the return path can lag or disagree.
- **Return traffic matters.** A successful hijack in one direction is not a successful hijack end to end.

## Results

The observer preferred the more specific `/25` for that half of the prefix while keeping the legitimate `/24` for the rest. Prepend and `LOCAL_PREF` changed the ranking of equal-length routes, but neither could outrank the longer prefix. The useful lesson was not “BGP is insecure” — it was how routine policy interactions can produce a surprising forwarding state.

## References

- RFC 4271 — BGP-4
- [How BGP actually chooses a path](/notes/networking/how-bgp-chooses-a-path)
- [Reading a packet capture without guessing](/notes/networking/reading-a-packet-capture)
