# Gerald Ibina — Portfolio

Plain HTML, CSS and JavaScript. No framework, no build step.

## Files

- `index.html` — all page content
- `styles.css` — colour and type tokens at the top (`:root`), light + dark themes
- `script.js` — project rows, hover preview, filters, quick menu (Ctrl/⌘ K), clock, load-speed readout
- `resume.html` + `assets/Gerald-Ibina-Resume.pdf` — web résumé and its PDF
- `assets/work/` — screenshots: `name-thumb.webp` (640×400, hover preview + mobile row thumbnail), `name.webp` (first screen) and `name-full.webp` (full homepage, scrolls inside the open row)
- Private projects (POS, booking, CRM) are rows with `class="row row--private"` and no screenshot
- `serve.mjs` — optional local preview server

## Preview locally

```powershell
node serve.mjs
```

Then open http://localhost:5173

## Add a project

Copy one `<li class="row">` block in `index.html` and change:

- `data-tags` → `shopify` or `wordpress` (drives the filters; update the counts on the filter buttons)
- `data-peek` → the small screenshot shown on hover
- the row cells, the `aria-controls` / panel `id` pair (must be unique), the text, links and `data-src` of the full screenshot

Full screenshots load only when a row is hovered or opened, so adding projects doesn't slow the first load.

## Résumé PDF

After editing `resume.html`, open it in Chrome → Print → Save as PDF (headers and footers off) and overwrite
`assets/Gerald-Ibina-Resume.pdf`. Phone number and references are intentionally left off the public version.

## Deploy

Hosted on GitHub Pages from the `main` branch (repo root): https://dlarskie7.github.io/geraldibinaportfolio/
Push to `main` and the live site updates within a minute or two.
If you move to a custom domain, update the `og:url` and `og:image` tags in `index.html`.
