/* MaxAdmin — local-draft content editor for site-data.json.
   No backend: edits live in memory + localStorage only. "Export" downloads
   a replacement site-data.json; publishing is still a manual commit+push
   (see admin-editor-feature-plan.md for why). */
(function () {
  const LS_KEY = "maxadmin-draft-v1";
  const { esc } = window.RenderUtils;

  let published = null; // last-fetched, on-disk content — what "Reset" reverts to
  let draft = null; // in-memory working copy, mirrored to localStorage
  let activePage = "index.html";
  let previewDebounce = null;

  const formRoot = document.getElementById("form-root");
  const statusEl = document.getElementById("status-text");
  const frame = document.getElementById("preview-frame");

  init();

  function init() {
    fetch("../js/site-data.json", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        published = data;
        const saved = localStorage.getItem(LS_KEY);
        draft = saved ? JSON.parse(saved) : structuredClone(published);
        buildForm();
        loadPreview(activePage);
        setStatus(saved ? "Restored unsaved draft from this browser." : "Loaded published content.");
      })
      .catch((err) => {
        console.error(err);
        setStatus("Failed to load site-data.json — see console.");
      });

    document.getElementById("btn-reset").addEventListener("click", resetDraft);
    document.getElementById("btn-export").addEventListener("click", exportJson);
    document.querySelectorAll(".preview-tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".preview-tabs button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activePage = btn.dataset.page;
        loadPreview(activePage);
      });
    });

    // Delegated handlers so dynamically added/removed list items never need
    // individual listeners re-bound.
    formRoot.addEventListener("input", onFieldChange);
    formRoot.addEventListener("change", onFieldChange);
    formRoot.addEventListener("click", onFormClick);
  }

  // ---- path helpers (e.g. "work.2.title", "hero.headline.0") ----
  function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split(".");
    let o = obj;
    for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
    o[keys[keys.length - 1]] = value;
  }

  function onFieldChange(e) {
    const t = e.target;
    const path = t.dataset.path;
    if (!path) return;

    let value = t.value;
    switch (t.dataset.type) {
      case "lines":
        value = value.split("\n").map((s) => s.trim()).filter(Boolean);
        break;
      case "number":
        value = value === "" ? 0 : Number(value);
        break;
      case "number-nullable":
        value = value === "" ? null : Number(value);
        break;
      default:
        break; // text / textarea / url / select — stored as-is
    }
    setPath(draft, path, value);

    if (t.dataset.check === "powerbi") {
      const warn = t.parentElement.querySelector(".warn");
      if (warn) warn.style.display = value && !/^https:\/\/app\.powerbi\.com\/view\?r=/.test(value) ? "" : "none";
    }

    saveDraft();
  }

  function onFormClick(e) {
    const addBtn = e.target.closest("[data-add-array]");
    if (addBtn) {
      const arrayPath = addBtn.dataset.addArray;
      const arr = getPath(draft, arrayPath);
      arr.push(JSON.parse(addBtn.dataset.template));
      buildForm();
      saveDraft();
      return;
    }
    const removeBtn = e.target.closest("[data-remove-array]");
    if (removeBtn) {
      const arrayPath = removeBtn.dataset.removeArray;
      const index = Number(removeBtn.dataset.index);
      const arr = getPath(draft, arrayPath);
      if (confirm("Remove this item from the draft?")) {
        arr.splice(index, 1);
        buildForm();
        saveDraft();
      }
    }
  }

  function saveDraft() {
    localStorage.setItem(LS_KEY, JSON.stringify(draft));
    setStatus("Draft saved locally · " + new Date().toLocaleTimeString());
    clearTimeout(previewDebounce);
    previewDebounce = setTimeout(refreshPreview, 150);
  }

  function setStatus(msg) {
    statusEl.textContent = msg;
  }

  // ---- preview iframe ----
  function loadPreview(page) {
    frame.onload = () => {
      refreshPreview();
      // The page's own initial fetch of the published JSON can resolve
      // *after* onload fires and would otherwise clobber this draft render.
      setTimeout(refreshPreview, 200);
    };
    // Cache-bust the document itself (not just its JS assets) so switching
    // tabs always reflects the latest published site-data.json/templates.
    frame.src = "../" + page + "?t=" + Date.now();
  }

  function refreshPreview() {
    try {
      const win = frame.contentWindow;
      if (win && typeof win.__render === "function") win.__render(draft);
    } catch (err) {
      // Cross-origin or not-yet-ready — ignore, next debounce tick will retry.
    }
  }

  // ---- reset / export ----
  function resetDraft() {
    if (!confirm("Discard the local draft and reload from the published site-data.json?")) return;
    draft = structuredClone(published);
    localStorage.removeItem(LS_KEY);
    buildForm();
    refreshPreview();
    setStatus("Reset to published version.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2) + "\n"], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "site-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Exported. Replace site/js/site-data.json with the downloaded file, then commit + push.");
  }

  // ---- form building ----
  function field(path, label, value, opts) {
    opts = opts || {};
    const type = opts.type || "text";
    const dataType = opts.dataType || type;
    const checkAttr = opts.check ? ` data-check="${opts.check}"` : "";
    let control;
    if (type === "textarea" || type === "lines") {
      const text = type === "lines" ? (value || []).join("\n") : value || "";
      control = `<textarea data-path="${esc(path)}" data-type="${dataType}"${checkAttr} rows="${opts.rows || 3}">${esc(text)}</textarea>`;
    } else if (type === "select") {
      const optsHtml = opts.options
        .map((o) => `<option value="${esc(o)}"${o === value ? " selected" : ""}>${esc(o)}</option>`)
        .join("");
      control = `<select data-path="${esc(path)}" data-type="${dataType}">${optsHtml}</select>`;
    } else {
      const inputType = type === "number" || type === "number-nullable" ? "number" : type === "url" ? "url" : "text";
      const v = value == null ? "" : value;
      control = `<input type="${inputType}" data-path="${esc(path)}" data-type="${dataType}"${checkAttr} value="${esc(v)}" />`;
    }
    const warnHtml = opts.check ? `<div class="warn" style="display:none">Doesn't look like a Power BI "Publish to web" link.</div>` : "";
    return `<div class="field"><label>${esc(label)}</label>${control}${warnHtml}</div>`;
  }

  function listSection(title, arrayPath, items, fieldsConfig, template, renderHeader) {
    const itemsHtml = items
      .map((item, i) => {
        const fieldsHtml = fieldsConfig.map((f) => field(`${arrayPath}.${i}.${f.key}`, f.label, item[f.key], f)).join("");
        return `
        <div class="list-item">
          <div class="list-item-head">
            <span>${esc(renderHeader ? renderHeader(item, i) : `#${i + 1}`)}</span>
            <button type="button" class="list-item-remove" data-remove-array="${esc(arrayPath)}" data-index="${i}">Remove</button>
          </div>
          ${fieldsHtml}
        </div>`;
      })
      .join("");

    return `
      <details class="field-section" open>
        <summary>${esc(title)} (${items.length})</summary>
        ${itemsHtml}
        <button type="button" class="list-add" data-add-array="${esc(arrayPath)}" data-template='${JSON.stringify(template).replace(/'/g, "&#39;")}'>+ Add ${esc(title.toLowerCase())}</button>
      </details>`;
  }

  function buildForm() {
    const d = draft;

    const identityHtml = `
      <details class="field-section" open>
        <summary>Identity</summary>
        ${field("identity.name", "Name", d.identity.name)}
        ${field("identity.title", "Current title", d.identity.title)}
        ${field("identity.location", "Location", d.identity.location)}
        ${field("identity.phone", "Phone", d.identity.phone)}
        ${field("identity.email", "Email", d.identity.email)}
      </details>`;

    const heroHtml = `
      <details class="field-section">
        <summary>Home hero</summary>
        ${field("hero.kicker", "Kicker (bold)", d.hero.kicker)}
        ${field("hero.kickerSub", "Kicker (rest)", d.hero.kickerSub)}
        ${field("hero.headline.0", "Headline line 1", d.hero.headline[0])}
        ${field("hero.headline.1", "Headline line 2 (italic)", d.hero.headline[1])}
        ${field("hero.lede", "Lede paragraph", d.hero.lede, { type: "textarea", rows: 4 })}
        ${field("hero.photoCaption", "Photo caption", d.hero.photoCaption)}
      </details>`;

    const highlightsHtml = listSection(
      "Stats band",
      "highlights",
      d.highlights,
      [
        { key: "value", label: "Value" },
        { key: "label", label: "Label" },
      ],
      { value: "", label: "" },
      (item) => item.value + " " + item.label
    );

    const aboutHtml = `
      <details class="field-section">
        <summary>About section</summary>
        ${field("about.text", "About text", d.about.text, { type: "textarea", rows: 5 })}
      </details>`;

    const profileHtml = `
      <details class="field-section">
        <summary>CV profile</summary>
        ${field("profile", "Profile summary", d.profile, { type: "textarea", rows: 5 })}
      </details>`;

    const experienceHtml = listSection(
      "Experience",
      "experience",
      d.experience,
      [
        { key: "role", label: "Role" },
        { key: "company", label: "Company" },
        { key: "location", label: "Location" },
        { key: "dates", label: "Dates" },
        { key: "bullets", label: "Bullets (one per line)", type: "lines", dataType: "lines", rows: 4 },
      ],
      { role: "", company: "", location: "", dates: "", bullets: [] },
      (item) => item.role + " · " + item.company
    );

    const earlierCareerHtml = `
      <details class="field-section">
        <summary>Earlier career</summary>
        ${field("earlierCareer", "Earlier career line", d.earlierCareer, { type: "textarea", rows: 3 })}
      </details>`;

    const educationHtml = listSection(
      "Education",
      "education",
      d.education,
      [
        { key: "name", label: "Name" },
        { key: "org", label: "Organization" },
      ],
      { name: "", org: "" },
      (item) => item.name
    );

    const skillsLanguagesHtml = `
      <details class="field-section">
        <summary>Skills &amp; languages</summary>
        ${field("skills", "Skills (one per line)", d.skills, { type: "lines", dataType: "lines", rows: 6 })}
        ${field("languages", "Languages (one per line)", d.languages, { type: "lines", dataType: "lines", rows: 3 })}
      </details>`;

    const linksHtml = listSection(
      "Contact links",
      "links",
      d.links,
      [
        { key: "label", label: "Label" },
        { key: "url", label: "URL", type: "url" },
      ],
      { label: "", url: "" },
      (item) => item.label
    );

    const workHtml = listSection(
      "Work items",
      "work",
      d.work,
      [
        { key: "id", label: "ID (used in URLs — no spaces)" },
        { key: "title", label: "Title" },
        { key: "kind", label: "Kind", type: "select", options: ["dashboard", "repo"] },
        { key: "category", label: "Filter category", type: "select", options: ["dashboards", "agentic", "data-science"] },
        { key: "tag", label: "Tag text (e.g. \"POWER BI · LIVE\")" },
        { key: "year", label: "Year", type: "number" },
        { key: "homeRank", label: "Home page rank (blank = not featured on home)", type: "number-nullable" },
        { key: "blurb", label: "Description", type: "textarea", rows: 3 },
        { key: "embedUrl", label: "Power BI embed URL (dashboards only)", type: "url", check: "powerbi" },
        { key: "liveUrl", label: "Live site URL", type: "url" },
        { key: "githubUrl", label: "GitHub URL", type: "url" },
        { key: "caseUrl", label: "Case study page (e.g. vineworks.html) - with a home rank, shows as the big card on Home" },
      ],
      { id: "", title: "", kind: "repo", category: "agentic", tag: "", year: new Date().getFullYear(), homeRank: null, blurb: "", embedUrl: "", liveUrl: "", githubUrl: "", caseUrl: "" },
      (item) => item.title || "(untitled)"
    );

    formRoot.innerHTML = [
      identityHtml,
      heroHtml,
      highlightsHtml,
      aboutHtml,
      profileHtml,
      experienceHtml,
      earlierCareerHtml,
      educationHtml,
      skillsLanguagesHtml,
      linksHtml,
      workHtml,
    ].join("");
  }
})();
