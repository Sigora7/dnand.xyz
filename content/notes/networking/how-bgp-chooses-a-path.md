---
title: How BGP actually chooses a path
description: The decision process as a sequence of filters, not a single "shortest path" calculation.
date: 2026-11-20
tags: [networking, bgp, routing, note/evergreen]
aliases: [BGP best path selection]
---

BGP is often described as a path-vector protocol that picks the shortest path. That is only the first half of the sentence. The real behavior is a **decision process**: a sequence of comparisons where earlier attributes can end the argument before later ones are considered.

## The order that matters

For routes to the same prefix, the usual Cisco-style ordering is:

1. Highest **weight** (local to the router)
2. Highest **LOCAL_PREF**
3. Locally originated (network or aggregate)
4. Shortest **AS_PATH**
5. Lowest **origin** type (IGP < EGP < incomplete)
6. Lowest **MED** (with caveats about comparison scope)
7. eBGP over iBGP
8. Lowest IGP metric to the next hop
9. Oldest route (for eBGP)
10. Lowest router ID
11. Lowest neighbor address

Two things fall out of this list:

- **Longest prefix wins before any of it.** A more specific route is a different destination, not a better path to the same one. That is why a `/25` can hijack half a `/24` while the `/24` remains selected for the other half.
- **Policy is not an afterthought.** Weight and `LOCAL_PREF` are local policy knobs. They are not metrics of the path; they are expressions of what the network operator wants.

## A useful way to read a route

```text
BGP routing table entry for 203.0.113.0/24
  from 192.0.2.1 (192.0.2.1)
  Origin IGP, metric 0, localpref 150, valid, external, best
  AS path: 64513 64512
```

Ask, in order: is it the only route? Is the prefix length the same? If yes, which attribute decided it? The `best` marker is the end of the story, not the explanation.

## What I keep getting wrong

- Comparing `MED` across different neighboring ASes without checking whether the comparison is allowed.
- Treating the RIB and FIB as the same table. They are updated by different machinery and can disagree during convergence.
- Forgetting the return path. A route that is best outbound says nothing about whether the reply will arrive.

## Related

- [BGP Route Hijack Lab](/work/bgp-route-hijack-lab)
- [Reading a packet capture without guessing](./reading-a-packet-capture)
