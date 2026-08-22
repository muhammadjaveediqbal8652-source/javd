# RankLab — Ahrefs-style SEO Explorer (Clone Script)

A self-contained, front-end **Ahrefs-style SEO dashboard** you can drop onto any
group-buy / SEO tools platform as a demo or white-label front end. It ships as
plain HTML/CSS/JS with **zero dependencies and zero build step** — unzip and
open, or drop it behind any web server.

> **Note:** This is a UI clone that runs on **simulated data**. It does not crawl
> the web, call the real Ahrefs API, or provide real SEO metrics. Numbers are
> generated deterministically from the domain you type (the same domain always
> returns the same figures). It is **not affiliated with or endorsed by Ahrefs**.

## Features

- **Dashboard overview** — Domain Rating gauge, backlinks, referring domains,
  organic traffic, 12-month traffic chart, backlink-type donut, traffic by country.
- **Site Explorer** — full metric grid (DR/UR, keywords, traffic value, paid
  keywords), growth chart and keyword-position distribution.
- **Keywords Explorer** — ranking keyword table with position, volume, keyword
  difficulty bar, CPC and traffic.
- **Backlinks** — live backlink table with DR badges, anchor text, dofollow/nofollow.
- **Top Pages** — best pages by organic traffic and traffic value.
- **Site Audit** — health score gauge and prioritized issue list.
- **Competitors** — domains competing for the same keywords.
- Deterministic mock data engine, self-drawn SVG charts (no CDN), responsive
  layout with a collapsible sidebar, and a working domain search.

## Project structure

```
ahrefs-clone/
├── index.html          # App shell (sidebar, topbar, layout)
├── css/
│   └── style.css        # Ahrefs-inspired theme
└── js/
    ├── data.js          # Deterministic mock data engine
    ├── charts.js        # Self-contained SVG charts (area, donut, bars)
    └── app.js           # Views, routing and interactivity
```

## Run it

It is 100% static — pick any option:

**Option A — just open the file**

Open `index.html` directly in a browser.

**Option B — serve it (recommended)**

```bash
cd ahrefs-clone
python3 -m http.server 8000
# then visit http://localhost:8000
```

Or with Node:

```bash
npx serve ahrefs-clone
```

## Usage

1. Type any domain in the top search bar (e.g. `ahrefs.com`, `example.com`).
2. Click **Analyze** — every panel updates for that domain.
3. Use the left sidebar to switch between Dashboard, Site Explorer, Keywords,
   Backlinks, Top Pages, Site Audit and Competitors.

## Customizing

- **Branding:** change `RankLab` and the logo letter in `index.html`, and the
  `--brand` color in `css/style.css`.
- **Metrics / ranges:** tune the number ranges in `js/data.js`.
- **Real data:** replace `MockSEO.generate()` in `js/data.js` with a `fetch()`
  to your own backend/API and return the same object shape.

## Deploying to a group-buy panel

Because it is static, you can host it on any stack (PHP/Nginx/Apache/Node) or a
static host. To gate it behind a login or credit system, place it behind your
existing panel's auth and swap the mock engine for your backend endpoint.

## License

Provided as-is for demo and educational use.
