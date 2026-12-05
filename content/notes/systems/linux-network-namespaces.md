---
title: Linux network namespaces
description: A small, disposable network on one machine — and why it is the best lab tool you already have.
date: 2026-09-30
tags: [systems, linux, networking, lab, note/evergreen]
aliases: [netns]
---

A network namespace is a complete, isolated network stack: interfaces, routes, firewall rules, and sockets. It is the cheapest way to build a multi-router lab without owning a second machine.

## A two-node lab in a few commands

```bash
ip netns add left
ip netns add right

ip link add veth-left type veth peer name veth-right
ip link set veth-left netns left
ip link set veth-right netns right

ip -n left addr add 10.0.0.1/30 dev veth-left
ip -n right addr add 10.0.0.2/30 dev veth-right
ip -n left link set veth-left up
ip -n right link set veth-right up
ip -n left link set lo up
ip -n right link set lo up

ip netns exec left ping -c 3 10.0.0.2
```

That is a point-to-point link between two isolated hosts, with no root-level interface leaking into the host stack.

## Why it is useful

- **Repeatable:** tear down with `ip netns del` and start clean.
- **Safe:** broken routes and firewall rules stay inside the namespace.
- **Composable:** connect namespaces with veth pairs, bridges, or a router namespace.
- **Scriptable:** the whole topology can live in a shell script or a container.

## Things that bite

- A namespace has its own loopback; it starts down. Bring up `lo` or half your tools will behave strangely.
- `ip netns exec` is not a full shell; use `ip netns exec <ns> bash` when you need one.
- Container runtimes create namespaces too. “It works on the host” is not a statement about the namespace.
- Capture on the veth end that actually sees the traffic you care about.

## Related

- [Segmented Home Lab](/work/segmented-home-lab)
- [Reading a packet capture without guessing](../networking/reading-a-packet-capture)
