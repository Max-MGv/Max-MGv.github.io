# max-mgv.vercel.app — personal site

Minimal static site: no build step, no dependencies. Edit a file, refresh the browser.

## Structure

| File | What it is |
|---|---|
| `index.html` | Home — intro, featured work, about |
| `projects.html` | Power BI dashboards (live embeds) + GitHub projects |
| `cv.html` | CV page |
| `vineworks.html` | Vineworks case study (text lives in this file, not in `site-data.json`) |
| `js/site-data.json` | **All site content lives here.** One file drives every page — edit this, or use `/MaxAdmin`. |
| `js/render-utils.js` | Shared fetch + HTML-escaping helpers used by every render script |
| `js/home-render.js` | Renders `site-data.json` into `index.html` |
| `js/work-render.js` | Renders `site-data.json` into `projects.html` |
| `js/cv-render.js` | Renders `site-data.json` into `cv.html` |
| `MaxAdmin/` | Local-draft content editor UI (unlisted — see below) |
| `vercel.json` | Makes Vercel serve pages without `.html` in the address |
| `css/style.css` | All styling, light + dark mode. Colors are at the top. |
| `Max_Mg_CV.pdf` / `Max_Mg_CV_Compact.pdf` | Downloadable CV PDFs |

## Updating content

**Option A — `/MaxAdmin`:** open `https://max-mgv.vercel.app/MaxAdmin/` (not linked
in nav — bookmark it). Edit any field; the preview pane on the right shows the
real page updating live. Nothing publishes automatically — click
**Export site-data.json**, replace `site/js/site-data.json` with the downloaded
file, then commit & push. See `admin-editor-feature-plan.md` for the full design
rationale and the reasoning behind why publishing stays a manual step.

**Option B — edit the file directly:** open `js/site-data.json` and edit the
JSON (jobs, bullets, skills, work items, links — everything is one plain
structure). Keep it valid JSON — a syntax error breaks rendering on every page,
since all three pages read from this one file.

After a content change, if CV-relevant fields changed (profile, experience,
education, skills, languages, or identity), regenerate the PDF: run
`update-cv-pdf.ps1` (in the folder above this one), or manually open `cv.html`,
Ctrl+P → Save as PDF → overwrite the PDF file.

## Adding a Power BI dashboard

In Power BI Service: File → Embed report → **Publish to web** → copy the link.
Add a new entry to the `work` array in `site-data.json` (or via `/MaxAdmin`)
with `"kind": "dashboard"`, `"category": "dashboards"`, and that URL as
`embedUrl`.

## Previewing locally

Any static server works, e.g.: `python -m http.server 8741 --directory site`
then open http://localhost:8741

Menu links have no `.html` (both hosts add it), so a plain local server cannot
follow them. Locally, open `/projects.html`, `/cv.html` or `/vineworks.html` directly.

## Deploying

This folder's contents go in the `Max-MGv.github.io` repo (root). A push to
`main` updates the old address, https://max-mgv.github.io (GitHub Pages).
The main address, https://max-mgv.vercel.app, is published separately from a
clean checkout with `vercel deploy --prod`.
