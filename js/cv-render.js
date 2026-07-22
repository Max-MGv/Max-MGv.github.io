/* Renders site-data.json into the #cv element on cv.html.
   You shouldn't need to touch this file — edit content via /MaxAdmin or
   js/site-data.json instead. */
(function () {
  const el = document.getElementById("cv");
  if (!el) return;
  const { esc, loadSiteData, showLoadError } = window.RenderUtils;

  // Exposed so /MaxAdmin can re-render this exact page with unsaved draft
  // data for a true live preview, instead of only ever showing published data.
  window.__render = render;

  loadSiteData("")
    .then((d) => render(d))
    .catch((err) => showLoadError(el, err));

  function render(d) {
    const id = d.identity;

    const linkHtml = d.links
      .map((l) => `<span><a href="${esc(l.url)}">${esc(l.label)}</a></span>`)
      .join("");

    const jobs = d.experience
      .map(
        (j) => `
        <div class="cv-job">
          <div class="cv-job-head">
            <div>
              <h3>${esc(j.role)}</h3>
              <div class="cv-company">${esc(j.company)}${j.location ? " · " + esc(j.location) : ""}</div>
            </div>
            <div class="cv-dates">${esc(j.dates)}</div>
          </div>
          ${j.bullets.length ? `<ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
        </div>`
      )
      .join("");

    const education = d.education
      .map((e) => `<li class="cv-inline-list"><strong>${esc(e.name)}</strong> — ${esc(e.org)}</li>`)
      .join("");

    el.innerHTML = `
      <header class="cv-head">
        <h1 class="cv-name">${esc(id.name)}</h1>
        <div class="cv-title-line">${esc(id.title)} · ${esc(id.location)}</div>
        <div class="cv-contact">
          <span><a href="mailto:${esc(id.email)}">${esc(id.email)}</a></span>
          <span>${esc(id.phone)}</span>
          ${linkHtml}
        </div>
      </header>

      <div class="cv-section">
        <h2>Profile</h2>
        <p style="font-size:14.5px">${esc(d.profile)}</p>
      </div>

      <div class="cv-section">
        <h2 class="cv-section-head-toggle">
          <span>Experience</span>
          <span class="cv-toggle" role="group" aria-label="CV detail level">
            <button type="button" data-view="detailed">Detailed</button>
            <button type="button" data-view="compact">Positions only</button>
          </span>
        </h2>
        ${jobs}
        <div class="cv-job">
          <div class="cv-job-head">
            <div><h3>Earlier career</h3></div>
          </div>
          <p style="font-size:13.5px;color:var(--muted);margin-top:4px">${esc(d.earlierCareer)}</p>
        </div>
      </div>

      <div class="cv-two-col">
        <div class="cv-section">
          <h2>Skills</h2>
          <ul>${d.skills.map((s) => `<li class="cv-inline-list">${esc(s)}</li>`).join("")}</ul>
        </div>
        <div>
          <div class="cv-section">
            <h2>Education</h2>
            <ul>${education}</ul>
          </div>
          <div class="cv-section">
            <h2>Languages</h2>
            <p class="cv-inline-list">${d.languages.map(esc).join(" · ")}</p>
          </div>
        </div>
      </div>
    `;

    // cv.html's inline script owns the detailed/compact toggle and download
    // button, but can't bind to buttons that don't exist until this async
    // render finishes — tell it we're ready.
    document.dispatchEvent(new CustomEvent("cv:rendered"));
  }
})();
