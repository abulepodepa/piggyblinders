/* Gallery: renders the sample tokens from data/samples.json with tier filters. */
(function () {
  const grid = document.getElementById("grid");
  const filters = document.getElementById("filters");
  let tokens = [];

  const tierColor = (t) => (CONFIG.TIERS[t] ? CONFIG.TIERS[t].color : "#aaaeba");

  function card(t) {
    const traits = [
      t.Body, t.Head, t.Cap, t.Eyes, t.Accessory, t.Outfit, t.Marking, t.Background,
    ].filter(Boolean);
    return `
      <article class="card" data-tier="${t.tier}">
        <img src="img/samples/${t.id}.png" alt="Piggy Blinders #${String(t.id).padStart(4, "0")}" loading="lazy" />
        <div class="meta">
          <div class="id"><span>#${String(t.id).padStart(4, "0")}</span><span style="color:${tierColor(t.tier)}">${t.tier.toUpperCase()}</span></div>
          <div class="traits">${traits.join(" · ")}</div>
        </div>
      </article>`;
  }

  function render(tier) {
    const list = tier === "all" ? tokens : tokens.filter((t) => t.tier === tier);
    grid.innerHTML = list.length
      ? list.map(card).join("")
      : `<p class="sub">No tokens at this tier in the 12-token sample.</p>`;
  }

  fetch("data/samples.json")
    .then((r) => r.json())
    .then((data) => {
      tokens = data;
      render("all");
    })
    .catch(() => {
      grid.innerHTML = `<p class="sub">Could not load data/samples.json</p>`;
    });

  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    [...filters.children].forEach((c) => c.classList.remove("on"));
    b.classList.add("on");
    render(b.dataset.tier);
  });
})();
