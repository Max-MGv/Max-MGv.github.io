/* Renders site-data.json into projects.html's dashboard embeds and repo
   cards. Edit content via /MaxAdmin or js/site-data.json. */
(function () {
  const { esc, loadSiteData, showLoadError, ICONS } = window.RenderUtils;

  // Exposed so /MaxAdmin can re-render this exact page with unsaved draft
  // data for a true live preview, instead of only ever showing published data.
  window.__render = render;

  loadSiteData("")
    .then((d) => {
      render(d);
      // One-time page wiring — must NOT re-run on later admin re-renders,
      // or every draft edit would re-toggle the hash-linked dashboard open/closed.
      wireFilters();
      handleHashArrival();
    })
    .catch((err) => showLoadError(document.getElementById("dashboard-list"), err));

  function render(d) {
    const dashboards = d.work.filter((w) => w.kind === "dashboard");
    const agentic = d.work.filter((w) => w.category === "agentic");
    const dataScience = d.work.filter((w) => w.category === "data-science");

    const dashList = document.getElementById("dashboard-list");
    if (dashList) {
      dashList.innerHTML = dashboards
        .map((w, i) => {
          const no = String(i + 1).padStart(2, "0");
          return `
      <div class="embed-card" id="${esc(w.id)}" data-cat="dashboards">
        <div class="embed-head">
          <div>
            <div class="tagline">${ICONS.bar}${no} · POWER BI · LIVE</div>
            <h3>${esc(w.title)}</h3>
            <p>${esc(w.blurb)}</p>
          </div>
          <div class="embed-actions">
            <button class="btn accent" data-embed="${esc(w.embedUrl)}">Load dashboard</button>
            <a class="btn" href="${esc(w.embedUrl)}" target="_blank" rel="noopener">Full screen ↗</a>
          </div>
        </div>
        <div class="embed-frame"></div>
      </div>`;
        })
        .join("");
      wireEmbedButtons(dashList);
    }

    const agenticList = document.getElementById("agentic-list");
    if (agenticList) agenticList.innerHTML = agentic.map(repoCardHtml).join("");

    const dataScienceList = document.getElementById("data-science-list");
    if (dataScienceList) dataScienceList.innerHTML = dataScience.map(repoCardHtml).join("");
  }

  function repoCardHtml(w) {
    const links = [];
    if (w.caseUrl) links.push(`<a href="${esc(w.caseUrl)}">Case study →</a>`);
    if (w.liveUrl) links.push(`<a href="${esc(w.liveUrl)}" target="_blank" rel="noopener">${w.caseUrl ? "Live demo" : "Live site"} ↗</a>`);
    if (w.githubUrl) links.push(`<a href="${esc(w.githubUrl)}" target="_blank" rel="noopener">GitHub ↗</a>`);

    // Single link (no GitHub/live split) renders as one clickable card,
    // matching how repo-only entries looked before this was data-driven.
    if (links.length <= 1) {
      const href = w.liveUrl || w.githubUrl || "#";
      return `
        <a class="card" href="${esc(href)}" target="_blank" rel="noopener" data-cat="${esc(w.category)}">
          <div class="meta">${ICONS.code}${esc(w.tag)}</div>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.blurb)}</p>
        </a>`;
    }

    return `
      <div class="card" data-cat="${esc(w.category)}">
        <div class="meta">${ICONS.code}${esc(w.tag)}</div>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.blurb)}</p>
        <div class="card-links">${links.join("")}</div>
      </div>`;
  }

  function wireEmbedButtons(scope) {
    scope.querySelectorAll("button[data-embed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".embed-card");
        const frame = card.querySelector(".embed-frame");
        if (!frame.querySelector("iframe")) {
          const iframe = document.createElement("iframe");
          iframe.src = btn.dataset.embed;
          iframe.allowFullscreen = true;
          frame.appendChild(iframe);
        }
        const open = frame.classList.toggle("open");
        btn.textContent = open ? "Hide dashboard" : "Load dashboard";
      });
    });
  }

  function wireFilters() {
    const filterPills = document.querySelectorAll(".filter-pill");
    const catItems = document.querySelectorAll("[data-cat]");
    const catSections = document.querySelectorAll("section[data-cat-section]");

    function applyFilter(filter) {
      catItems.forEach((el) => {
        el.style.display = filter === "all" || el.dataset.cat === filter ? "" : "none";
      });
      catSections.forEach((sec) => {
        const anyVisible = [...sec.querySelectorAll("[data-cat]")].some((el) => el.style.display !== "none");
        sec.style.display = anyVisible ? "" : "none";
      });
      filterPills.forEach((p) => p.classList.toggle("active", p.dataset.filter === filter));
    }

    filterPills.forEach((p) => p.addEventListener("click", () => applyFilter(p.dataset.filter)));
  }

  function handleHashArrival() {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains("embed-card")) {
      const btn = target.querySelector("button[data-embed]");
      if (btn) btn.click();
      target.classList.add("flash");
      setTimeout(() => target.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
      setTimeout(() => target.classList.remove("flash"), 2000);
    }
  }
})();
