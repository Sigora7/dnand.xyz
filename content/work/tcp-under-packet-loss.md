---
title: TCP Under Packet Loss
description: A small netem testbed for watching congestion control when the path stops being polite.
date: 2026-11-12
tags: [networking, tcp, measurement, lab]
year: 2026
role: Solo
stack: [Linux netem, Python, Wireshark]
status: archived
unlisted: true
---

**Question:** how do CUBIC and BBR differ when loss is introduced gradually rather than as a single cliff?

## Testbed

Two Linux network namespaces connected by a veth pair. `tc netem` on the sender’s egress adds delay and loss; a Python client moves a fixed amount of data and records the congestion window, RTT, and retransmissions.

```bash
ip netns add client
ip netns add server
ip link add veth0 type veth peer name veth1
ip link set veth0 netns client
ip link set veth1 netns server

# inside the client namespace
tc qdisc add dev veth0 root netem delay 20ms loss 0.1%
```

The loss rate is stepped from `0.01%` to `2%`, with a short settle period at each step. Each run is repeated three times; the interesting part is the shape of the response, not a single number.

## Observations

- CUBIC backs off sharply on loss and then probes again; the sawtooth is obvious in the cwnd trace.
- BBR keeps a much steadier rate under low loss but becomes more sensitive to the queueing delay introduced by the same `netem` rule.
- At higher loss, both spend a meaningful fraction of the run recovering rather than sending new data.
- Retransmission timing is easier to read from a capture than from socket statistics; the two disagree in useful ways.

## What I would change

Pin the receiver window, run longer steady-state periods, and capture at both endpoints so the return path is visible. The next version should also compare a shallow-buffer and a deep-buffer queue, because “loss” and “delay” are not interchangeable signals.

## References

- [TCP congestion control](/notes/networking/tcp-congestion-control)
- [Notes on queueing delay](/notes/systems/queueing-delay)
- RFC 9438 — CUBIC; RFC 9002 — QUIC loss recovery (for contrast)
