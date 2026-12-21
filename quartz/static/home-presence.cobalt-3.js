// Ephemeral homepage presence: a name, a colour, an arrival time, and cursors.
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
  const clock = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  let started = false;
  let startScheduled = false;
  let client = null;

  function nodes() {
    return {
      strip: document.querySelector("[data-presence-strip]"),
      list: document.querySelector("[data-visitor-list]"),
      count: document.querySelector("[data-people-count]"),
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

  function stamp(person) {
    const at = Number(person.presence?.arrivedAt);
    if (!Number.isFinite(at)) return "--:--";
    return clock.format(new Date(at));
  }

  function sortedPeople(everyone) {
    return [...everyone].sort((a, b) => {
      if (a.isMe !== b.isMe) return a.isMe ? -1 : 1;
      return Number(a.presence?.arrivedAt || 0) - Number(b.presence?.arrivedAt || 0);
    });
  }

  function render(everyone) {
    const { strip, list, count } = nodes();
    if (!strip || !list) return;
    const people = sortedPeople(everyone);
    if (count) count.textContent = people.length === 1 ? "1 here" : `${people.length} here`;
    strip.dataset.state = "live";
    strip.replaceChildren();
    for (const person of people.slice(0, 6)) {
      const item = document.createElement("li");
      item.style.setProperty("--visitor-ink", person.color || COLORS[0]);
      item.title = person.isMe ? `${person.name || "you"} (you)` : person.name || "anonymous";
      if (person.isMe) item.dataset.me = "";
      const name = document.createElement("span");
      name.className = "presence-name";
      name.textContent = person.name || "anonymous";
      const time = document.createElement("time");
      time.dateTime = Number.isFinite(Number(person.presence?.arrivedAt))
        ? new Date(Number(person.presence.arrivedAt)).toISOString()
        : "";
      time.textContent = stamp(person);
      item.append(name, time);
      strip.appendChild(item);
    }
    if (people.length > 6) {
      const more = document.createElement("li");
      more.className = "presence-more";
      more.textContent = `+${people.length - 6}`;
      strip.appendChild(more);
    }

    list.replaceChildren();
    for (const person of people.slice(0, 8)) {
      const row = document.createElement("li");
      row.className = "visitor-row";
      if (person.isMe) row.dataset.me = "";
      row.title = person.isMe ? `${person.name || "you"} (you)` : person.name || "anonymous";
      const dot = document.createElement("i");
      dot.className = "visitor-dot";
      dot.style.setProperty("--visitor-ink", person.color || COLORS[0]);
      const name = document.createElement("span");
      name.className = "visitor-name";
      name.textContent = person.name || "anonymous";
      const time = document.createElement("time");
      time.className = "visitor-time";
      time.textContent = stamp(person);
      row.append(dot, name, time);
      list.appendChild(row);
    }
  }

  function quiet(message = "The field is quiet.") {
    const { strip, list, count } = nodes();
    if (count) count.textContent = "offline";
    if (strip) {
      strip.dataset.state = "offline";
      strip.replaceChildren();
      const item = document.createElement("li");
      item.className = "presence-empty";
      item.textContent = message;
      strip.appendChild(item);
    }
    if (list) {
      list.replaceChildren();
      const row = document.createElement("li");
      row.className = "visitor-empty";
      row.textContent = message;
      list.appendChild(row);
    }
  }

  function refresh() {
    if (started && client) render(client.people.everyone);
  }

  async function start() {
    if (started) return;
    const { strip } = nodes();
    if (!strip || strip.getClientRects().length === 0) return;
    started = true;
    const guard = setTimeout(() => quiet("No other nodes are visible right now."), 20000);
    try {
      const module = await import("https://cdn.jsdelivr.net/npm/playhtml@2.17.0/+esm");
      const playhtml = module.playhtml;
      await playhtml.init({
        room: "dnand-garden-front-page",
        cursors: {
          enabled: true,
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
      quiet("No other nodes are visible right now.");
    }
  }

  function scheduleStart() {
    if (started || startScheduled) return;
    startScheduled = true;
    const run = () => {
      startScheduled = false;
      void start();
    };
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(run, { timeout: 1200 });
    } else {
      window.setTimeout(run, 250);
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
