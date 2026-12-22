// Shared search dialog and colour toggle for the garden.
(() => {
  if (window.__gardenControlsLoaded) return;
  window.__gardenControlsLoaded = true;

  let dialog = null;
  let input = null;
  let status = null;
  let results = null;
  let indexPromise = null;
  let searchTimer = 0;

  function loadIndex() {
    if (indexPromise) return indexPromise;
    indexPromise = fetch("/static/contentIndex.json", { headers: { Accept: "application/json" } })
      .then((response) => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .catch((error) => {
        console.warn("[garden-search] could not load the index", error);
        indexPromise = null;
        throw error;
      });
    return indexPromise;
  }

  function pageHref(slug) {
    if (slug === "index") return "/";
    if (slug.endsWith("/index")) return "/" + slug.slice(0, -6);
    return "/" + slug;
  }

  function snippet(text, needle) {
    const clean = String(text || "")
      .replace(/[#>*_`\[\]()!-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return "";
    if (!needle) return clean.slice(0, 120) + (clean.length > 120 ? "…" : "");
    const lower = clean.toLowerCase();
    const at = lower.indexOf(needle.toLowerCase());
    if (at < 0) return clean.slice(0, 120) + (clean.length > 120 ? "…" : "");
    const start = Math.max(0, at - 42);
    const end = Math.min(clean.length, at + needle.length + 78);
    return (start > 0 ? "…" : "") + clean.slice(start, end) + (end < clean.length ? "…" : "");
  }

  async function runSearch() {
    if (!input || !results || !status) return;
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (!query) {
      status.textContent = "Search notes, work, library, and everything else in the garden.";
      return;
    }
    status.textContent = "Searching…";
    let index;
    try {
      index = await loadIndex();
    } catch {
      status.textContent = "The index is unavailable right now.";
      return;
    }
    const tokens = query.split(/\s+/).filter(Boolean);
    const matches = [];
    for (const [slug, page] of Object.entries(index || {})) {
      if (!page || typeof page !== "object") continue;
      const title = String(page.title || slug);
      const titleLower = title.toLowerCase();
      const content = String(page.content || "");
      const contentLower = content.toLowerCase();
      const tags = (page.tags || []).join(" ").toLowerCase();
      let score = 0;
      let matchesAll = true;
      for (const token of tokens) {
        let tokenScore = 0;
        if (titleLower === token) tokenScore += 24;
        else if (titleLower.startsWith(token)) tokenScore += 15;
        else if (titleLower.includes(token)) tokenScore += 10;
        if (tags.includes(token)) tokenScore += 5;
        if (contentLower.includes(token)) tokenScore += 2;
        if (!tokenScore) {
          matchesAll = false;
          break;
        }
        score += tokenScore;
      }
      if (!matchesAll) continue;
      if (titleLower === query) score += 12;
      matches.push({ slug, title, score, snippet: snippet(content, tokens[0]) });
    }
    matches.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
    const top = matches.slice(0, 12);
    if (!top.length) {
      status.textContent = `No pages match “${input.value.trim()}”.`;
      return;
    }
    status.textContent = `${matches.length} ${matches.length === 1 ? "page" : "pages"} found`;
    for (const match of top) {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = pageHref(match.slug);
      link.className = "internal internal-link garden-search-result";
      const title = document.createElement("span");
      title.className = "garden-search-title";
      title.textContent = match.title;
      link.appendChild(title);
      if (match.snippet) {
        const copy = document.createElement("span");
        copy.className = "garden-search-snippet";
        copy.textContent = match.snippet;
        link.appendChild(copy);
      }
      li.appendChild(link);
      results.appendChild(li);
    }
  }

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "garden-search-dialog";
    dialog.setAttribute("aria-label", "Search David's Tensor Garden");
    dialog.innerHTML = [
      '<div class="garden-search-panel">',
      '<div class="garden-search-head">',
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/></svg>',
      '<input class="garden-search-input" type="search" autocomplete="off" spellcheck="false" placeholder="Search the garden…" aria-label="Search this site"/>',
      '<button type="button" class="garden-search-close" aria-label="Close search">×</button>',
      "</div>",
      '<p class="garden-search-status" role="status"></p>',
      '<ul class="garden-search-results"></ul>',
      "</div>",
    ].join("");
    input = dialog.querySelector(".garden-search-input");
    status = dialog.querySelector(".garden-search-status");
    results = dialog.querySelector(".garden-search-results");
    dialog.querySelector(".garden-search-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    input.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(runSearch, 70);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        const first = results && results.querySelector("a");
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    results.addEventListener("click", (event) => {
      if (event.target.closest("a")) dialog.close();
    });
    return dialog;
  }

  function openSearch() {
    const d = ensureDialog();
    if (!d.isConnected) document.body.appendChild(d);
    if (!d.open) d.showModal();
    input.value = "";
    results.replaceChildren();
    status.textContent = "Search notes, work, library, and everything else in the garden.";
    window.setTimeout(() => input.focus(), 20);
  }

  document.addEventListener("click", (event) => {
    const searchButton = event.target.closest("[data-site-search]");
    if (searchButton) {
      event.preventDefault();
      openSearch();
      return;
    }
    const themeButton = event.target.closest("[data-theme-toggle]");
    if (themeButton) {
      event.preventDefault();
      const quartzToggle = document.querySelector(".darkmode");
      if (quartzToggle) quartzToggle.click();
    }
  });
})();
