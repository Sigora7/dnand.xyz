// A small Obsidian-style neighbourhood graph for the landing page.
// Reads Quartz's contentIndex.json once and draws the pages within three
// links of the garden root. No external graph library is loaded.
(() => {
  if (window.__gardenGraphLoaded) return;
  window.__gardenGraphLoaded = true;

  const states = new Set();
  let graphPromise = null;
  let graphData = null;

  const norm = (raw) =>
    String(raw || "")
      .replace(/^\.?\//, "")
      .replace(/^\/+|\/+$/g, "")
      .replace(/\/index$/, "")
      .trim() || "index";

  function pagePath(slug) {
    if (slug === "index") return "/";
    if (slug.endsWith("/index")) return "/" + slug.slice(0, -6);
    return "/" + slug;
  }

  function buildGraph(index) {
    const entries = Object.entries(index || {}).filter(
      ([slug, value]) => value && typeof value === "object" && !slug.startsWith("tags/") && !slug.endsWith(".base") && slug !== "cv",
    );
    const byNormalized = new Map(entries.map(([slug]) => [norm(slug), slug]));
    const bySlug = new Map(entries);
    const adj = new Map(entries.map(([slug]) => [slug, new Set()]));
    const edgeKeys = new Set();

    for (const [slug, value] of entries) {
      for (const raw of value.links || []) {
        const normalized = norm(raw);
        const target = byNormalized.get(normalized) || byNormalized.get(normalized + "/index");
        if (!target || target === slug || !bySlug.has(target)) continue;
        adj.get(slug).add(target);
        adj.get(target).add(slug);
        const key = slug < target ? slug + "|" + target : target + "|" + slug;
        edgeKeys.add(key);
      }
    }

    const depth = new Map([["index", 0]]);
    const queue = ["index"];
    for (let i = 0; i < queue.length; i++) {
      const slug = queue[i];
      if (depth.get(slug) >= 3) continue;
      for (const target of adj.get(slug) || []) {
        if (!depth.has(target)) {
          depth.set(target, depth.get(slug) + 1);
          queue.push(target);
        }
      }
    }

    const nodes = [...depth.keys()].map((slug) => ({
      slug,
      title: bySlug.get(slug).title || slug,
      depth: depth.get(slug),
    }));
    const nodeBySlug = new Map(nodes.map((node) => [node.slug, node]));
    const edges = [...edgeKeys]
      .map((key) => key.split("|"))
      .filter(([a, b]) => nodeBySlug.has(a) && nodeBySlug.has(b))
      .map(([a, b]) => [nodeBySlug.get(a), nodeBySlug.get(b)]);

    const rand = (text) => {
      let value = 2166136261;
      for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
      return (value % 1000) / 1000;
    };
    const byDepth = [0, 1, 2, 3].map((d) => nodes.filter((node) => node.depth === d));
    for (const depthNodes of byDepth) {
      depthNodes.forEach((node, index) => {
        if (node.depth === 0) {
          node.x = 0;
          node.y = 0;
          return;
        }
        const ring = node.depth === 1 ? 0.44 : node.depth === 2 ? 0.68 : 0.84;
        const angle = (index / Math.max(1, depthNodes.length)) * Math.PI * 2 + node.depth * 0.78 + rand(node.slug) * 0.45;
        node.x = Math.cos(angle) * ring * (0.88 + rand(node.slug + "x") * 0.16);
        node.y = Math.sin(angle) * ring * (0.88 + rand(node.slug + "y") * 0.16);
      });
    }

    for (let iteration = 0; iteration < 170; iteration++) {
      for (const node of nodes) {
        node.fx = 0;
        node.fy = 0;
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 0.02) {
            dx = (rand(a.slug + b.slug) - 0.5) * 0.04 + 0.02;
            dy = (rand(b.slug + a.slug) - 0.5) * 0.04 + 0.02;
            distance = Math.sqrt(dx * dx + dy * dy) || 0.03;
          }
          const force = 0.012 / (distance * distance);
          const ux = dx / distance;
          const uy = dy / distance;
          a.fx -= ux * force;
          a.fy -= uy * force;
          b.fx += ux * force;
          b.fy += uy * force;
        }
      }
      for (const [a, b] of edges) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const force = (distance - 0.26) * 0.036;
        const ux = (dx / distance) * force;
        const uy = (dy / distance) * force;
        a.fx += ux;
        a.fy += uy;
        b.fx -= ux;
        b.fy -= uy;
      }
      for (const node of nodes) {
        if (node.depth === 0) {
          node.x = 0;
          node.y = 0;
          continue;
        }
        node.fx -= node.x * 0.018;
        node.fy -= node.y * 0.018;
        node.x = Math.max(-0.96, Math.min(0.96, node.x + node.fx * 0.55));
        node.y = Math.max(-0.96, Math.min(0.96, node.y + node.fy * 0.55));
      }
    }

    return { nodes, edges };
  }

  function loadGraph() {
    if (graphPromise) return graphPromise;
    graphPromise = fetch("/static/contentIndex.json", { headers: { Accept: "application/json" } })
      .then((response) => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then((index) => {
        graphData = buildGraph(index);
        return graphData;
      })
      .catch((error) => {
        console.warn("[garden-graph] could not load the neighbourhood", error);
        return null;
      });
    return graphPromise;
  }

  function palette() {
    const style = getComputedStyle(document.documentElement);
    const get = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    return {
      root: get("--secondary", "#284c98"),
      node: get("--gray", "#77716a"),
      link: get("--gray", "#77716a"),
    };
  }

  function draw(state) {
    const { host, canvas, ctx, pointer } = state;
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!ctx || width < 2 || height < 2 || !graphData) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const colors = palette();
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.44;
    const point = (node) => [cx + node.x * radius, cy + node.y * radius];
    state.points = new Map();

    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = colors.link;
    ctx.lineWidth = 0.7;
    for (const [a, b] of graphData.edges) {
      const [ax, ay] = point(a);
      const [bx, by] = point(b);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    for (const node of graphData.nodes) {
      const [x, y] = point(node);
      state.points.set(node.slug, { node, x, y });
      const isRoot = node.depth === 0;
      const isHover = pointer && pointer.node === node;
      ctx.globalAlpha = isRoot ? 1 : isHover ? 0.95 : 0.68;
      ctx.fillStyle = isRoot ? colors.root : colors.node;
      ctx.beginPath();
      const r = isRoot ? 5.2 : node.depth === 1 ? 3 : 2.25;
      ctx.arc(x, y, isHover ? r + 1.3 : r, 0, Math.PI * 2);
      ctx.fill();
      if (isRoot) {
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function attach(host) {
    if (!host || states.has(host) || host.getClientRects().length === 0) return;
    let canvas = host.querySelector("canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);
    }
    const tip = host.querySelector("[data-garden-graph-tip]");
    const state = { host, canvas, tip, ctx: canvas.getContext("2d"), pointer: null };
    states.add(state);

    const resize = () => draw(state);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(resize).observe(host);
    window.addEventListener("resize", resize);

    const locate = (event) => {
      if (!state.points) return null;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let best = null;
      let bestDistance = 15 * 15;
      for (const value of state.points.values()) {
        const dx = value.x - x;
        const dy = value.y - y;
        const distance = dx * dx + dy * dy;
        if (distance < bestDistance) {
          bestDistance = distance;
          best = value;
        }
      }
      return best;
    };

    const move = (event) => {
      const found = locate(event);
      if (!found) {
        state.pointer = null;
        canvas.style.cursor = "";
        if (tip) tip.classList.remove("is-visible");
        draw(state);
        return;
      }
      state.pointer = found;
      canvas.style.cursor = "pointer";
      if (tip) {
        tip.textContent = found.node.title;
        tip.style.left = found.x + "px";
        tip.style.top = Math.max(18, found.y - 8) + "px";
        tip.classList.add("is-visible");
      }
      draw(state);
    };

    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", () => {
      state.pointer = null;
      canvas.style.cursor = "";
      if (tip) tip.classList.remove("is-visible");
      draw(state);
    });
    canvas.addEventListener("click", (event) => {
      const found = locate(event);
      if (found) window.location.href = pagePath(found.node.slug);
    });

    loadGraph().then((data) => {
      if (data) draw(state);
    });
  }

  function init() {
    document.querySelectorAll("[data-garden-graph]").forEach(attach);
    for (const state of states) {
      if (!state.host.isConnected) {
        states.delete(state);
      } else if (graphData) {
        draw(state);
      }
    }
  }

  document.addEventListener("nav", () => window.setTimeout(init, 0));
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
  new MutationObserver(() => {
    for (const state of states) if (state.host.isConnected) draw(state);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["saved-theme", "data-theme", "class"] });
})();
