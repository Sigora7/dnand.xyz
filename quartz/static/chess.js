(() => {
  const root = document.getElementById("chess-dashboard");
  if (!root) return;

  const username = (root.dataset.username || "").trim();
  const statusEl = root.querySelector("[data-chess-status]");
  const noteEl = root.querySelector("[data-chess-chart-note]");
  const svg = root.querySelector(".chess-chart");
  const controls = ["rapid", "blitz", "bullet", "daily"];

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function setRating(control, last, best) {
    const value = root.querySelector(`[data-rating="${control}"]`);
    const bestEl = root.querySelector(`[data-best="${control}"]`);
    if (value) value.textContent = last ? String(last) : "â€”";
    if (bestEl) bestEl.textContent = best ? `best ${best}` : "";
  }

  async function getJson(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function drawChart(points) {
    if (!svg) return;
    if (points.length < 2) {
      if (noteEl) noteEl.textContent = "Rating progression appears once there are recent rated games.";
      return;
    }
    const width = 600;
    const height = 180;
    const pad = 18;
    const values = points.map((p) => p.rating);
    const min = Math.min(...values) - 20;
    const max = Math.max(...values) + 20;
    const span = Math.max(1, max - min);
    const step = (width - pad * 2) / (points.length - 1);
    const coords = points.map((point, index) => {
      const x = pad + index * step;
      const y = height - pad - ((point.rating - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const ns = "http://www.w3.org/2000/svg";
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const line = document.createElementNS(ns, "polyline");
    line.setAttribute("points", coords.join(" "));
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", "var(--secondary, #2f5d57)");
    line.setAttribute("stroke-width", "2");
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("stroke-linejoin", "round");
    svg.appendChild(line);

    const last = points[points.length - 1];
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", String(width - pad));
    dot.setAttribute("cy", coords[coords.length - 1].split(",")[1]);
    dot.setAttribute("r", "3.5");
    dot.setAttribute("fill", "var(--secondary, #2f5d57)");
    svg.appendChild(dot);

    if (noteEl) noteEl.textContent = `${last.control} Â· ${points.length} rated games Â· latest ${last.rating}`;
  }

  async function load() {
    if (!username || username === "CHESS_USERNAME") {
      setStatus("Set a Chess.com username in content/chess.md to load live ratings.");
      return;
    }
    try {
      root.classList.remove("is-inactive");
      const stats = await getJson(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/stats`);
      const map = { rapid: "chess_rapid", blitz: "chess_blitz", bullet: "chess_bullet", daily: "chess_daily" };
      for (const control of controls) {
        const block = stats[map[control]];
        setRating(control, block?.last?.rating, block?.best?.rating);
      }
      setStatus(`Chess.com Â· @${username} Â· public stats loaded`);

      const archives = await getJson(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/archives`);
      const months = (archives.archives || []).slice(-6);
      const points = [];
      for (const month of months) {
        try {
          const games = await getJson(month);
          for (const game of games.games || []) {
            const side = (game.white?.username || "").toLowerCase() === username.toLowerCase() ? "white" : "black";
            const player = game[side];
            if (!player?.rating) continue;
            points.push({
              rating: player.rating,
              control: game.time_class || "game",
              time: game.end_time || 0,
            });
          }
        } catch {
          // A single month can be private or empty; keep the rest.
        }
      }
      points.sort((a, b) => a.time - b.time);
      drawChart(points.slice(-80));
    } catch (error) {
      root.classList.add("is-inactive");
      setStatus(`@${username} is currently inactive. The live ratings and chart will populate after reactivation; the log below is editable now.`);
      if (noteEl) noteEl.textContent = "No public rating history is available while the account is inactive.";
    }
  }

  load();
})();

