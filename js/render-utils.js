/* Shared helpers for every page that renders from site-data.json.
   esc() prevents any edited text (via /MaxAdmin) from being interpreted as
   HTML when inserted with innerHTML. */
window.RenderUtils = (function () {
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function loadSiteData(basePath) {
    const path = (basePath || "") + "js/site-data.json";
    return fetch(path, { cache: "no-store" }).then((r) => {
      if (!r.ok) throw new Error("site-data.json failed to load: " + r.status);
      return r.json();
    });
  }

  function showLoadError(container, err) {
    console.error(err);
    if (container) {
      container.innerHTML =
        '<p style="padding:24px;color:#a33">Content failed to load (site-data.json). ' +
        "Check the browser console for details.</p>";
    }
  }

  const ICONS = {
    bar: '<svg class="ico" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 13V7M8 13V3M13 13V9"/></svg>',
    code: '<svg class="ico" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4 1.5 8 5 12M11 4 14.5 8 11 12"/></svg>',
  };

  /* mailto: links don't do anything visible if the browser has no default
     mail client configured. Copy the address to the clipboard as a fallback
     so the user still gets something useful out of the click. */
  function initMailtoFallback() {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      link.addEventListener("click", () => {
        if (!navigator.clipboard) return;
        const email = link.href.replace(/^mailto:/, "").split("?")[0];
        navigator.clipboard.writeText(email).then(() => {
          const tip = document.createElement("span");
          tip.className = "copied-tip";
          tip.textContent = "Copied!";
          link.appendChild(tip);
          setTimeout(() => tip.remove(), 1400);
        }).catch(() => {});
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMailtoFallback);
  } else {
    initMailtoFallback();
  }

  return { esc, loadSiteData, showLoadError, ICONS };
})();
