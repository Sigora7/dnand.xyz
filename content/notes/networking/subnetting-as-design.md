---
title: Subnetting as a design tool, not a quiz
description: Prefix length is a decision about failure domains, policy, and how much address space you are willing to waste.
date: 2026-10-28
tags: [networking, addressing, design, note/evergreen]
---

Subnetting exercises usually ask for the broadcast address. The more useful question is: **what do you want to be able to control separately?**

## Prefix length is a boundary

A subnet boundary is where broadcast stops, where a router can enforce policy, and where a failure can be contained. That makes prefix length a design decision, not arithmetic:

| Prefix | Addresses | Typical use |
|---|---|---|
| `/24` | 254 usable | A simple LAN or lab segment |
| `/25` | 126 | Split a LAN into two policy domains |
| `/30` | 2 | Point-to-point links |
| `/31` | 2 | Point-to-point without broadcast (RFC 3021) |
| `/32` | 1 | A host route or loopback |

A `/24` is comfortable and wasteful. A `/25` is often enough for a lab and gives you a clean boundary. The right answer depends on how many failure domains you want to pay for.

## Plan from the router outward

1. List the policy boundaries you need: trusted, lab, guests, management.
2. Allocate a block per boundary, with room to grow.
3. Choose prefix lengths that make the boundary obvious in the address.
4. Document the plan where the firewall rules live.

If the address plan and the firewall policy disagree, the address plan is wrong.

## The trap

Borrowing bits to make a quiz answer fit is not design. A subnet that exists only because the worksheet needed four equal pieces is a subnet you will have to explain later. Start from the boundaries you actually need.

## Related

- [Segmented Home Lab](/work/segmented-home-lab)
- [Linux network namespaces](../systems/linux-network-namespaces)
