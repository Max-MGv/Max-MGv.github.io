/* Renders site-data.json into index.html's hero, stats band, selected-work
   rows and about section. Edit content via /MaxAdmin or js/site-data.json. */
(function () {
  const root = document.body;
  if (!root) return;
  const { esc, loadSiteData, showLoadError, ICONS } = window.RenderUtils;

  // Exposed so /MaxAdmin can re-render this exact page with unsaved draft
  // data for a true live preview, instead of only ever showing published data.
  window.__render = render;

  loadSiteData("")
    .then((d) => render(d))
    .catch((err) => showLoadError(document.getElementById("hero-kicker"), err));

  function w_case(w) { return w.caseUrl; }

  function render(d) {
    const h = d.hero;

    const kicker = document.getElementById("hero-kicker");
    if (kicker) kicker.innerHTML = `<b>${esc(h.kicker)}</b>&nbsp;&nbsp;${esc(h.kickerSub)}`;

    const headline = document.getElementById("hero-headline");
    if (headline) {
      headline.innerHTML = h.headline.map((line, i) => (i === 0 ? esc(line) : `<em>${esc(line)}</em>`)).join("<br />");
    }

    const lede = document.getElementById("hero-lede");
    if (lede) lede.textContent = h.lede;

    const cap = document.getElementById("hero-photo-cap");
    if (cap) cap.textContent = h.photoCaption;

    const band = document.getElementById("stats-band");
    if (band) {
      band.innerHTML = d.highlights
        .map((s) => `<span><b>${esc(s.value)}</b> ${esc(s.label)}</span>`)
        .join("");
    }

    const workList = document.getElementById("selected-work");
    if (workList) {
      const rows = d.work
        .filter((w) => w.homeRank != null && !w.caseUrl)
        .sort((a, b) => a.homeRank - b.homeRank);

      const f = d.work.find((w) => w.caseUrl && w.homeRank != null);
      const featureHtml = !f ? "" : `
        <article class="feature">
          <div class="feature-text">
            <div class="meta">${esc(f.tag)}</div>
            <h3><a href="${esc(w_case(f))}">${esc(f.title)}</a></h3>
            <p>${esc(f.blurb)}</p>
            <div class="cta-row">
              <a class="btn accent" href="${esc(w_case(f))}">Read the case study →</a>
              <a class="btn" href="${esc(f.liveUrl)}" target="_blank" rel="noopener">Live demo ↗</a>
            </div>
          </div>
          <a class="feature-pic" href="${esc(w_case(f))}" tabindex="-1" aria-hidden="true">
            <img class="desk" src="img/vineworks/admin.webp" alt="" />
            <img class="ph" src="img/vineworks/book-en.webp" alt="" />
          </a>
        </article>`;

      const rowsHtml = rows
        .map((w, i) => {
          const no = String(i + 1).padStart(2, "0");
          const href = w.kind === "dashboard" ? `projects.html#${w.id}` : w.githubUrl || w.liveUrl;
          const goIcon = w.kind === "dashboard" ? "→" : "↗";
          const icon = w.kind === "dashboard" ? ICONS.bar : ICONS.code;
          return `
        <a class="row" href="${esc(href)}">
          <span class="no">${no}</span><span class="name">${esc(w.title)}</span>
          <span class="tag">${icon}${esc(w.tag)}</span><span class="yr">${esc(w.year)}</span><span class="go">${goIcon}</span>
        </a>`;
        })
        .join("");

      const nextNo = String(rows.length + 1).padStart(2, "0");
      workList.innerHTML = `
        ${featureHtml}${rowsHtml}
        <a class="row" href="projects.html">
          <span class="no">${nextNo}</span><span class="name">All work — dashboards + code</span>
          <span class="tag">EVERYTHING</span><span class="yr"></span><span class="go">→</span>
        </a>`;
    }

    const about = document.getElementById("about-text");
    if (about) about.textContent = d.about.text;
  }
})();
