---
title: Notes on queueing delay
description: Where latency comes from when the link is not saturated, and why "just add bandwidth" is not a latency fix.
date: 2026-10-16
tags: [systems, networking, performance, note/seedling]
---

Queueing delay is the time a packet spends waiting for a link that is momentarily busy. It is the part of latency that changes with load, and the part that makes a network feel different at 9am and 9pm.

## The shape

For a simple queue, average waiting time grows as utilization approaches 1. The exact curve depends on arrival and service distributions, but the qualitative behavior is stable:

- At low utilization, queueing is negligible.
- Near saturation, small increases in load produce large increases in delay.
- Beyond saturation, the queue grows without bound until something drops.

This is why “the link is only at 60%” can still feel slow: the relevant number is the **burstiness** at the bottleneck, not the daily average.

## Bufferbloat

A deep buffer turns a short burst into seconds of standing queue. The link is not saturated in the average sense, but every packet sits behind the burst. The fix is not more bandwidth; it is an active queue management policy or a smaller buffer.

```text
# inspect the queue discipline on an interface
tc qdisc show dev eth0
```

`fq_codel` and `cake` are the usual starting points on Linux. They keep the queue short and share capacity between flows.

## What to measure

- One-way delay, not just RTT (RTT hides asymmetric queueing).
- Delay under load, not only at idle.
- Queue occupancy if the device exposes it.
- Loss and delay together; either alone is ambiguous.

## A useful rule

If latency rises with load and falls when load drops, you are looking at a queue. If latency is high but flat, you are looking at propagation, serialization, or a fixed detour. The two need different fixes.

## Related

- [TCP congestion control](../networking/tcp-congestion-control)
- [TCP Under Packet Loss](/work/tcp-under-packet-loss)
