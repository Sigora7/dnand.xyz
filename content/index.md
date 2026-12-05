---
title: dnand
description: Notes on networks, systems, and computer science — a study garden and working portfolio.
date: 2026-12-05
---

<div class="hero">
  <p class="eyebrow">Computer science · networking</p>
  <h1>Notes on networks, systems, and the <em>space between</em>.</h1>
  <p class="lede">
    I’m a computer science student documenting what I learn about routing,
    protocols, and the machines underneath — part portfolio, part field notebook.
    The work is here; so is the working-out.
  </p>
  <div class="hero-actions">
    <a class="button" href="./work/">Selected work <span aria-hidden="true">↘</span></a>
    <a class="text-link" href="./notes/">Read the notes</a>
  </div>
</div>

<figure class="hero-art">
  <img src="./attachments/hero.svg" alt="Abstract line drawing of connected network routes crossing a contour map." />
  <figcaption>A route is a story about where something is going.</figcaption>
</figure>

<div class="section-head">
  <h2>Selected work</h2>
  <span class="count">03 projects</span>
</div>

<div class="cards">
  <article class="card">
    <a class="card-cover" href="./work/bgp-route-hijack-lab" aria-label="BGP Route Hijack Lab">
      <svg viewBox="0 0 640 400" role="img" aria-label="Network topology with labelled autonomous systems.">
        <rect width="640" height="400" class="cover-bg" />
        <g class="cover-rule" fill="none" stroke-width="1.2">
          <path d="M112 292L248 160 392 236 522 106" />
          <path d="M112 292L278 306 392 236" />
          <path d="M248 160L278 306" />
        </g>
        <g class="cover-node">
          <circle cx="112" cy="292" r="13" />
          <circle cx="248" cy="160" r="13" />
          <circle cx="392" cy="236" r="13" />
          <circle cx="522" cy="106" r="13" />
          <circle cx="278" cy="306" r="9" />
        </g>
        <g class="cover-label" font-size="10" letter-spacing="1">
          <text x="92" y="326">AS 64512</text>
          <text x="214" y="142">AS 64513</text>
          <text x="366" y="268">AS 64514</text>
          <text x="500" y="88">AS 64515</text>
          <text x="260" y="334">peer</text>
        </g>
        <path d="M522 106l-18 14 22 10z" class="cover-accent" />
      </svg>
    </a>
    <p class="card-kicker">Networking · lab</p>
    <h3><a href="./work/bgp-route-hijack-lab">BGP Route Hijack Lab</a></h3>
    <p>Announcing a more specific prefix into a four-AS topology, then watching the control plane rewrite everyone’s best path.</p>
    <p class="card-meta"><span>2026</span><span>FRRouting</span><span>Wireshark</span></p>
  </article>

  <article class="card">
    <a class="card-cover" href="./work/tcp-under-packet-loss" aria-label="TCP Under Packet Loss">
      <svg viewBox="0 0 640 400" role="img" aria-label="Congestion window and packet loss plotted over time.">
        <rect width="640" height="400" class="cover-bg" />
        <g class="cover-rule" stroke-width="1">
          <path d="M64 76H576M64 148H576M64 220H576M64 292H576" />
          <path d="M64 76V324M192 76V324M320 76V324M448 76V324M576 76V324" />
        </g>
        <path d="M64 300C96 296 112 250 144 244s20-52 56-58 24-46 60-52 20-38 56-44 20 42 56 20 18 56 60 44" class="cover-line" stroke-width="3" />
        <path d="M64 276C112 268 156 280 200 264s84 12 128-8 92 14 132-6 84 6 116-10" class="cover-dash" stroke-width="1.6" />
        <g class="cover-label" font-size="9" letter-spacing="1">
          <text x="64" y="348">t=0</text>
          <text x="300" y="348">rtt samples</text>
          <text x="576" y="348" text-anchor="end">t=60s</text>
          <text x="64" y="62">cwnd</text>
        </g>
        <circle cx="332" cy="144" r="4" class="cover-accent" />
        <text x="342" y="140" class="cover-label" font-size="9">loss</text>
      </svg>
    </a>
    <p class="card-kicker">Systems · measurement</p>
    <h3><a href="./work/tcp-under-packet-loss">TCP Under Packet Loss</a></h3>
    <p>A small testbed, a lot of netem, and a plot of how congestion control actually behaves when the path stops being polite.</p>
    <p class="card-meta"><span>2026</span><span>Linux netem</span><span>Python</span></p>
  </article>

  <article class="card">
    <a class="card-cover" href="./work/segmented-home-lab" aria-label="Segmented Home Lab">
      <svg viewBox="0 0 640 400" role="img" aria-label="Layered home network diagram with VLAN segments.">
        <rect width="640" height="400" class="cover-bg" />
        <g class="cover-rule" fill="none" stroke-width="1.2">
          <rect x="88" y="92" width="464" height="58" rx="2" />
          <rect x="88" y="186" width="464" height="58" rx="2" />
          <rect x="88" y="280" width="464" height="58" rx="2" />
          <path d="M320 150v36M320 244v36M320 338v34" />
        </g>
        <g class="cover-node">
          <rect x="160" y="72" width="64" height="40" rx="2" />
          <rect x="438" y="72" width="64" height="40" rx="2" />
          <rect x="160" y="166" width="64" height="40" rx="2" />
          <rect x="438" y="166" width="64" height="40" rx="2" />
          <rect x="160" y="260" width="64" height="40" rx="2" />
          <rect x="438" y="260" width="64" height="40" rx="2" />
        </g>
        <g class="cover-label" font-size="9" letter-spacing="1">
          <text x="96" y="76">VLAN 10 · trusted</text>
          <text x="96" y="170">VLAN 20 · lab</text>
          <text x="96" y="264">VLAN 30 · guests</text>
        </g>
        <rect x="288" y="118" width="64" height="24" class="cover-fw" />
        <text x="320" y="134" text-anchor="middle" class="cover-label" font-size="9">fw</text>
      </svg>
    </a>
    <p class="card-kicker">Infrastructure · writeup</p>
    <h3><a href="./work/segmented-home-lab">Segmented Home Lab</a></h3>
    <p>Rebuilding a flat home network into VLANs, a firewall with opinions, and a lab that can break without taking the house down.</p>
    <p class="card-meta"><span>2025</span><span>OPNsense</span><span>802.1Q</span></p>
  </article>
</div>

<div class="home-note-grid">
  <div>
    <p class="eyebrow">Now</p>
    <p><span class="status">studying</span></p>
    <p>Computer Networking: A Top-Down Approach; a four-AS FRRouting lab; and enough Linux to keep the lab honest.</p>
  </div>
  <div>
    <p class="eyebrow">Elsewhere</p>
    <p><a href="mailto:hello@dnand.xyz">hello@dnand.xyz</a><br /><a href="./notes/">The garden</a><br /><a href="./about">About</a></p>
  </div>
</div>
