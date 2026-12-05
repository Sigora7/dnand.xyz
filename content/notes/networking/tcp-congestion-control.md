---
title: TCP congestion control
description: Why the congestion window is a bet about the path, and what loss does to that bet.
date: 2026-11-12
tags: [networking, tcp, transport, note/evergreen]
---

TCP’s congestion control is a control loop that never gets a clean measurement. The sender infers the state of the path from acknowledgements, loss, and delay, then adjusts how much data it is willing to have in flight.

## The core variables

- **cwnd** — the congestion window, in bytes or segments. The sender’s guess at what the path can absorb.
- **rwnd** — the receiver’s advertised window. A limit from the other end, not the network.
- **ssthresh** — the boundary between slow start and congestion avoidance.
- **RTT** — the feedback delay. Every control decision is based on information that is already old.

Effective send window is `min(cwnd, rwnd)`. A lot of confusion disappears once you separate “the network is full” from “the receiver is full.”

## Slow start, then avoidance

Slow start is exponential: `cwnd` roughly doubles each RTT until it reaches `ssthresh` or loss occurs. Congestion avoidance is additive: roughly one segment per RTT. The asymmetry is deliberate — probing for capacity should be fast; backing off should be cautious.

On loss, the classic response is:

```
ssthresh = max(cwnd / 2, 2 * MSS)
cwnd = 1 MSS          # slow start after timeout
```

Fast retransmit and fast recovery avoid falling all the way back when duplicate ACKs indicate a single lost segment. Modern stacks add pacing, proportional rate reduction, and much more.

## CUBIC and BBR are different bets

- **CUBIC** treats loss as the primary congestion signal and uses a cubic function of time since the last reduction to probe again. It is loss-based and tends to fill buffers.
- **BBR** models the bottleneck bandwidth and the round-trip propagation time, and tries to operate near the bandwidth-delay product. It reacts to delay as well as loss, and behaves very differently on shallow buffers.

Neither is “better” in the abstract. The right question is: what does this path signal, and what does the algorithm do with that signal?

## Useful measurements

- cwnd over time (from `ss -ti` or a packet capture)
- retransmission rate and spurious retransmissions
- RTT and its variance
- goodput, not just throughput

## Related

- [TCP Under Packet Loss](/work/tcp-under-packet-loss)
- [Notes on queueing delay](../systems/queueing-delay)
