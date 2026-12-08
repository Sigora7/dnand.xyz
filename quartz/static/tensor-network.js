// A quiet field of tensor-shaped nodes. Generative, not a measured network.
(() => {
  const canvas = document.getElementById("tensor-network");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let edges = [];
  let frame = 0;
  let last = 0;
  let ink = "#344039";

  const random = (() => {
    let state = 0x6d2b79f5;
    return () => {
      state = (Math.imul(state ^ (state >>> 15), state | 1) + 0x6d2b79f5) >>> 0;
      return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    };
  })();

  function themeInk() {
    const style = getComputedStyle(document.documentElement);
    ink = style.getPropertyValue("--dark").trim() || "#344039";
  }

  function build() {
    const count = width < 700 ? 30 : width < 1100 ? 44 : 58;
    nodes = [];
    edges = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 0 : 1;
      const band = side === 0
        ? 0.015 + random() * 0.26
        : 0.725 + random() * 0.26;
      nodes.push({
        x: band * width,
        y: (0.04 + random() * 0.92) * height,
        r: 5 + random() * 8,
        kind: i % 5,
        phase: random() * Math.PI * 2,
        side,
      });
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const distances = nodes
        .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y), side: b.side }))
        .filter((item) => item.j !== i && item.side === a.side)
        .sort((x, y) => x.d - y.d);
      const n = 2 + (i % 2);
      for (let k = 0; k < Math.min(n, distances.length); k++) {
        const b = nodes[distances[k].j];
        edges.push({
          a,
          b,
          bend: (random() - 0.5) * 0.35,
          phase: random(),
          speed: 0.028 + random() * 0.035,
        });
      }
    }
  }

  function tensor(node, time) {
    const { x, y, r, kind, phase } = node;
    const pulse = 0.72 + Math.sin(time * 0.0007 + phase) * 0.16;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.38 * pulse;
    ctx.lineWidth = 0.8;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const s = r;
    if (kind === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
    } else if (kind === 1) {
      ctx.beginPath();
      for (let i = -2; i <= 2; i++) {
        ctx.moveTo(i * s * 0.5 + s * 0.18, 0);
        ctx.arc(i * s * 0.5, 0, s * 0.18, 0, Math.PI * 2);
      }
      ctx.stroke();
    } else if (kind === 2) {
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          ctx.strokeRect(i * s * 0.42 - s * 0.16, j * s * 0.42 - s * 0.16, s * 0.32, s * 0.32);
        }
      }
    } else if (kind === 3) {
      const h = s * 0.55;
      ctx.beginPath();
      ctx.moveTo(-h, -h * 0.5);
      ctx.lineTo(0, -h);
      ctx.lineTo(h, -h * 0.5);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.moveTo(-h, -h * 0.5);
      ctx.lineTo(-h, h * 0.5);
      ctx.lineTo(0, h);
      ctx.lineTo(0, 0);
      ctx.moveTo(h, -h * 0.5);
      ctx.lineTo(h, h * 0.5);
      ctx.lineTo(0, h);
      ctx.stroke();
    } else {
      const h = s * 0.58;
      for (let k = 0; k < 2; k++) {
        const q = h * (k ? 0.55 : 1);
        ctx.strokeRect(-q, -q, q * 2, q * 2);
      }
      ctx.beginPath();
      ctx.moveTo(-h, -h);
      ctx.lineTo(-h * 0.55, -h * 0.55);
      ctx.moveTo(h, -h);
      ctx.lineTo(h * 0.55, -h * 0.55);
      ctx.moveTo(-h, h);
      ctx.lineTo(-h * 0.55, h * 0.55);
      ctx.moveTo(h, h);
      ctx.lineTo(h * 0.55, h * 0.55);
      ctx.stroke();
    }
    ctx.restore();
  }

  function point(edge, t) {
    const { a, b } = edge;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const cx = (a.x + b.x) / 2 - dy * edge.bend;
    const cy = (a.y + b.y) / 2 + dx * edge.bend;
    const u = 1 - t;
    return {
      x: u * u * a.x + 2 * u * t * cx + t * t * b.x,
      y: u * u * a.y + 2 * u * t * cy + t * t * b.y,
    };
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.65;
    for (const edge of edges) {
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.moveTo(edge.a.x, edge.a.y);
      const dx = edge.b.x - edge.a.x;
      const dy = edge.b.y - edge.a.y;
      ctx.quadraticCurveTo(
        (edge.a.x + edge.b.x) / 2 - dy * edge.bend,
        (edge.a.y + edge.b.y) / 2 + dx * edge.bend,
        edge.b.x,
        edge.b.y,
      );
      ctx.stroke();
    }
    for (const edge of edges) {
      const t = (time * edge.speed + edge.phase) % 1;
      const p = point(edge, t);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const node of nodes) tensor(node, time);
    ctx.restore();
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    themeInk();
    build();
    draw(performance.now());
  }

  function animate(now) {
    if (document.hidden) {
      frame = requestAnimationFrame(animate);
      return;
    }
    if (now - last > 33) {
      last = now;
      draw(now);
    }
    frame = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) last = 0;
  });
  if (reduce.matches) {
    draw(0);
  } else {
    frame = requestAnimationFrame(animate);
  }
  reduce.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    if (reduce.matches) draw(performance.now());
    else frame = requestAnimationFrame(animate);
  });
  window.addEventListener("pagehide", () => cancelAnimationFrame(frame));
})();
