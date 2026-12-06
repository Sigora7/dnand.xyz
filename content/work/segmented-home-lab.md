---
title: Segmented Home Lab
description: Rebuilding a flat home network into VLANs, a firewall with opinions, and a lab that can break without taking the house down.
date: 2025-10-04
tags: [networking, infrastructure, vlan, lab]
year: 2025
role: Solo
stack: [OPNsense, 802.1Q, Linux]
status: archived
unlisted: true
---

**Question:** how much segmentation is enough to make a home lab useful without making it a second job?

## Before

A single flat `/24`: laptops, phones, a hypervisor, a NAS, and whatever machine was being reinstalled that week. Convenient, and a bad place to run deliberately broken routing experiments.

## After

| Segment | VLAN | Purpose |
|---|---|---|
| Trusted | 10 | Daily-driver machines and the NAS |
| Lab | 20 | Hypervisors, containers, disposable test networks |
| Guests | 30 | Untrusted devices; internet only |
| Management | 99 | Switch and firewall administration |

The firewall is the only router between segments. Inter-VLAN rules are default-deny, with explicit exceptions for the NAS and the management plane.

## What went wrong

- The first trunk configuration allowed the lab VLAN on the wrong port, which produced a broadcast storm in the least convenient way possible.
- DHCP was initially served from two places; the second server was found by packet capture, not by reading the config.
- “Temporary” allow-all rules have a way of becoming permanent. They now carry an expiry note.

## What I would do next

Move the lab hypervisor to its own physical NIC, add out-of-band access for the switch, and write the firewall rules as code so the running configuration is reproducible. The lab is useful precisely because it is allowed to fail; the segmented design is what keeps that failure local.

## References

- [Subnetting as a design tool, not a quiz](/notes/networking/subnetting-as-design)
- [Linux network namespaces](/notes/systems/linux-network-namespaces)
