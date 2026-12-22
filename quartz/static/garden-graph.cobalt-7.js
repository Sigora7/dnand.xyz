// Put Quartz's own graph view in the left neighbourhood rail on every page.
// The graph itself is rendered by @quartz-community/graph, so it has the same
// nodes, colours, layout, focus behaviour, and click handling as the library.
(() => {
  if (window.__gardenGraphLoaded) return;
  window.__gardenGraphLoaded = true;

  function placeGraph() {
    if (window.matchMedia("(max-width: 860px)").matches) return;
    const graph = document.querySelector(".sidebar .graph");
    if (!graph) return;
    const home = document.querySelector(".garden-left");
    if (home) {
      const heading = home.querySelector(".rail-head");
      if (!heading) return;
      if (graph.parentElement !== home) heading.insertAdjacentElement("afterend", graph);
      return;
    }
    const left = document.querySelector(".sidebar.left");
    if (!left) return;
    const title = left.querySelector(".page-title");
    if (graph.parentElement !== left) {
      if (title) title.insertAdjacentElement("afterend", graph);
      else left.prepend(graph);
    }
  }

  function schedule() {
    window.setTimeout(placeGraph, 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
  document.addEventListener("nav", schedule);
  window.addEventListener("resize", placeGraph);
})();
