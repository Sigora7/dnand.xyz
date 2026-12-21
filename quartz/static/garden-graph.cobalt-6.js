// Put Quartz's own graph view in the landing page's left neighbourhood rail.
// The graph itself is rendered by @quartz-community/graph, so it has the same
// nodes, colours, layout, focus behaviour, and click handling as the library.
(() => {
  if (window.__gardenGraphLoaded) return;
  window.__gardenGraphLoaded = true;

  function placeGraph() {
    if (window.matchMedia("(max-width: 860px)").matches) return;
    const left = document.querySelector(".garden-left");
    if (!left) return;
    const graph = document.querySelector(".sidebar .graph");
    if (!graph) return;
    const heading = left.querySelector(".rail-head");
    if (!heading) return;
    if (graph.parentElement !== left) heading.insertAdjacentElement("afterend", graph);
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
