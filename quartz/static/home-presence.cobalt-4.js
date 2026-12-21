// Ephemeral homepage presence: a compact count, a name, a colour, and cursors.
// The liveliness is real; the names are intentionally assigned, not identities.
(() => {
  if (window.__dnandPresenceLoaded) return;
  window.__dnandPresenceLoaded = true;

  const ADJECTIVES = [
    "quiet",
    "scalar",
    "sparse",
    "latent",
    "local",
    "gradient",
    "tensor",
    "stochastic",
    "linear",
    "dense",
    "gentle",
    "drifting",
  ];
  const NOUNS = [
    "kernel",
    "vector",
    "matrix",
    "tensor",
    "node",
    "layer",
    "field",
    "manifold",
    "signal",
    "graph",
    "basis",
    "embedding",
  ];
  const COLORS = ["#284c98", "#c2571f", "#b07a2f", "#5f6f8c", "#7b5a70", "#8a5b40"];

  let started = false;
  let startScheduled = false;
  let client = null;

  function nodes() {
    return {
      box: document.querySelector("[data-presence-inline]"),
      count: document.querySelector("[data-people-count]"),
      names: document.querySelector("[data-presence-names]"),
    };
  }

  function hash(text) {
    let value = 2166136261;
    for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
    return value;
  }

  function identity(seed) {
    const value = hash(String(seed));
    return {
      name: `${ADJECTIVES[value % ADJECTIVES.length]} ${NOUNS[(value >>> 8) % NOUNS.length]}`,
      color: COLORS[(value >>> 16) % COLORS.length],
    };
  }

  function sortedPeople(everyone) {
    return [...everyone].sort((a, b) => {
      if (a.isMe !== b.isMe) return a.isMe ? -1 : 1;
      return Number(a.presence?.arrivedAt || 0) - Number(b.presence?.arrivedAt || 0);
    });
  }

  function render(everyone) {
    const { box, count, names } = nodes();
    if (!box || !count) return;
    const people = sortedPeople(everyone);
    count.textContent = people.length === 1 ? "1 here" : `${people.length} here`;
    box.dataset.state = "live";
    if (names) {
      names.replaceChildren();
      for (const person of people.slice(0, 2)) {
        const item = document.createElement("span");
        item.className = "garden-presence-person";
        const dot = document.createElement("i");
        dot.className = "garden-presence-dot";
        dot.style.setProperty("--visitor-ink", person.color || COLORS[0]);
        const name = document.createElement("span");
        name.textContent = person.isMe ? "you" : person.name || "anonymous";
        item.append(dot, name);
        names.appendChild(item);
      }
      if (people.length > 2) {
        const more = document.createElement("span");
        more.textContent = `+${people.length - 2}`;
        names.appendChild(more);
      }
    }
  }

  function quiet(message = "quiet") {
    const { box, count, names } = nodes();
    if (box) box.dataset.state = "offline";
    if (count) count.textContent = message;
    if (names) names.replaceChildren();
  }

  function refresh() {
    if (started && client) render(client.people.everyone);
  }

  async function start() {
    if (started) return;
    const { box } = nodes();
    if (!box || box.getClientRects().length === 0) return;
    started = true;
    const guard = setTimeout(() => quiet("quiet"), 20000);
    try {
      const module = await import("https://cdn.jsdelivr.net/npm/playhtml@2.17.0/+esm");
      const playhtml = module.playhtml;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      await playhtml.init({
        room: "dnand-garden-front-page",
        cursors: {
          enabled: !coarse,
          room: "dnand-garden-front-page",
        },
      });
      client = playhtml;
      const me = playhtml.people.me;
      if (!me.name) {
        const found = identity(me.pid);
        me.name = found.name;
        me.color = found.color;
      }
      playhtml.people.setMyPresence("arrivedAt", Date.now());
      const update = () => render(playhtml.people.everyone);
      playhtml.people.onChange(update);
      update();
      clearTimeout(guard);
    } catch {
      clearTimeout(guard);
      quiet("quiet");
    }
  }

  function scheduleStart() {
    if (started || startScheduled) return;
    const { box } = nodes();
    if (!box || box.getClientRects().length === 0) return;
    startScheduled = true;
    const run = () => {
      startScheduled = false;
      void start();
    };
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 1600 });
    } else {
      window.setTimeout(run, 300);
    }
  }

  document.addEventListener("nav", () => {
    window.setTimeout(() => {
      if (started) refresh();
      else scheduleStart();
    }, 0);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleStart, { once: true });
  } else {
    scheduleStart();
  }
})();
