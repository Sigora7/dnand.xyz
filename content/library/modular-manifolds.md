---
title: Modular Manifolds
description: Jeremy Bernstein's essay on manifold-constrained optimization and modular manifolds — notes on the argument, not a summary of every equation.
date: 2026-12-06
tags: [library, essay, optimization, ai]
type: essay
author: Jeremy Bernstein
year: 2025
status: reading
link: https://thinkingmachines.ai/blog/modular-manifolds/
---

**Jeremy Bernstein — “Modular Manifolds” (Thinking Machines, Sep 26, 2025).**

An essay about keeping neural-network tensors healthy by constraining weights to manifolds, then co-designing the optimizer with that constraint. The concrete example is a manifold version of Muon on the Stiefel manifold; the broader proposal is *modular manifolds* — composable constraints that make large networks easier to train.

## The argument I am tracking

- Normalization is usually applied to activations or updates; this post asks what happens when the **weights** are constrained.
- A manifold constraint changes both the geometry and the optimization step; projecting after an unconstrained step is not the same as stepping in the tangent space.
- The choice of distance measure changes the best update direction, not just its size.
- Modularity is the scaling move: small, composable constraints instead of one global rule.

## Why it is on the shelf

I like papers that make a structural constraint do the work instead of adding another hyperparameter. The same instinct shows up in network design: a good boundary (a subnet, an allowlist, a typed interface) removes a class of failure before it happens.

## Questions

- Which constraints are worth the implementation complexity at small scale?
- How do manifold constraints interact with mixed precision and distributed training?
- Is “modular” a real compositional guarantee, or a useful design pattern?

> Notes from a first read; the math deserves a slower pass.
