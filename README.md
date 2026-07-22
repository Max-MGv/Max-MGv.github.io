# max-mgv.github.io — personal site

Minimal static site: no build step, no dependencies. Edit a file, refresh the browser.

## Structure

| File | What it is |
|---|---|
| `index.html` | Home — intro, featured work, about |
| `projects.html` | Power BI dashboards (live embeds) + GitHub projects |
| `cv.html` | CV page — renders itself from `js/cv-data.js` |
| `js/cv-data.js` | **Your CV content lives here.** Edit this to update your CV. |
| `js/cv-render.js` | Turns cv-data into HTML (no need to touch) |
| `css/style.css` | All styling, light + dark mode. Colors are at the top. |
| `Max_Mg_CV.pdf` | The downloadable CV recruiters get |

## Updating your CV

1. Edit `js/cv-data.js` (jobs, bullets, skills — it's a plain list).
2. Run `update-cv-pdf.ps1` (in the folder above this one) to regenerate the PDF.
   Or manually: open `cv.html`, Ctrl+P → Save as PDF → overwrite `Max_Mg_CV.pdf`.
3. Commit & push — done.

## Adding a Power BI dashboard

In Power BI Service: File → Embed report → **Publish to web** → copy the link.
In `projects.html`, copy an existing `embed-card` block and swap in the new
title, description, and URL (both in the button's `data-embed` and the
"Full screen" link).

## Previewing locally

Any static server works, e.g.: `python -m http.server 8741 --directory site`
then open http://localhost:8741

## Deploying

This folder's contents go in the `Max-MGv.github.io` repo (root). Push to
`main` and GitHub Pages serves it at https://max-mgv.github.io within a minute.
