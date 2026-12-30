// Identity-card gate for the home page: flip, pointer tilt, and "Proceed to site".
(() => {
  if (window.__idGateLoaded) return;
  window.__idGateLoaded = true;

  const STORAGE_KEY = "dnand-id-gate";
  const EXIT_MS = 620;
  const FRONT_LABEL = "Identity card for David Nnanna. Press to flip.";
  const BACK_LABEL =
    "Identity card for David Nnanna, back side showing. Press to flip to the front.";

  function seen() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markSeen() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* private mode: the card simply shows again next visit */
    }
  }

  function gate() {
    return document.querySelector("[data-id-gate]");
  }

  function setSiteInert(on) {
    document.querySelectorAll("#quartz-root, .garden-mobile-nav").forEach((el) => {
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }

  function show() {
    document.documentElement.classList.add("id-gate-on");
    setSiteInert(true);
  }

  function hide() {
    document.documentElement.classList.remove("id-gate-on");
    setSiteInert(false);
  }

  function flip(card) {
    if (!card) return;
    const flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", flipped ? "true" : "false");
    card.setAttribute("aria-label", flipped ? BACK_LABEL : FRONT_LABEL);
  }

  function resetCard(el) {
    const card = el.querySelector("[data-id-card]");
    if (card) {
      card.classList.remove("is-flipped");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", FRONT_LABEL);
    }
    el.classList.remove("is-leaving");
  }

  function dismiss(el) {
    if (!el || el.classList.contains("is-leaving")) return;
    markSeen();
    window.scrollTo(0, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hide();
      el.classList.remove("is-leaving");
      return;
    }
    el.classList.add("is-leaving");
    window.setTimeout(() => {
      hide();
      el.classList.remove("is-leaving");
    }, EXIT_MS);
  }

  function openGate() {
    const el = gate();
    if (!el) return;
    resetCard(el);
    hide();
    window.scrollTo(0, 0);
    void el.offsetWidth; // let display:none settle so the entrance animation replays
    show();
    bindTilt(el);
    const card = el.querySelector("[data-id-card]");
    if (card) window.setTimeout(() => card.focus({ preventScroll: true }), 60);
  }

  function bindTilt(el) {
    const tilt = el.querySelector("[data-id-tilt]");
    if (!tilt || tilt.dataset.idTiltBound) return;
    tilt.dataset.idTiltBound = "1";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scene = tilt.closest(".id-card-scene") || tilt;
    const reset = () => {
      tilt.style.setProperty("--tilt-x", "0deg");
      tilt.style.setProperty("--tilt-y", "0deg");
      tilt.style.setProperty("--mx", "35%");
      tilt.style.setProperty("--my", "28%");
    };

    scene.addEventListener("pointermove", (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      tilt.style.setProperty("--tilt-x", ((0.5 - py) * 8).toFixed(2) + "deg");
      tilt.style.setProperty("--tilt-y", ((px - 0.5) * 10).toFixed(2) + "deg");
      tilt.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      tilt.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });
    scene.addEventListener("pointerleave", reset);
    reset();
  }

  function sync() {
    const el = gate();
    if (!el) {
      hide();
      return;
    }
    if (document.body.dataset.slug !== "index" || seen()) {
      hide();
      return;
    }
    show();
    bindTilt(el);
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-id-open]")) {
      event.preventDefault();
      openGate();
      return;
    }
    const el = target.closest("[data-id-gate]");
    if (!el) return;

    if (target.closest("[data-id-proceed]")) {
      event.preventDefault();
      dismiss(el);
      return;
    }
    const card = target.closest("[data-id-card]");
    if (card || target.closest("[data-id-flip]")) {
      event.preventDefault();
      flip(card || el.querySelector("[data-id-card]"));
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target instanceof Element ? event.target : null;
    const card = target ? target.closest("[data-id-card]") : null;
    if (!card) return;
    event.preventDefault();
    flip(card);
  });

  document.addEventListener("nav", sync);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sync, { once: true });
  } else {
    sync();
  }
})();
