# LocalBoost — SaaS Tools for Local Business Growth

A complete, framework-free home page for **LocalBoost**, a fictional SaaS platform
that helps local businesses get found, win customers, and grow revenue — plus a
ready-to-share **PDF** containing the home page layout and the full source code.

## The PDF

**[`docs/LocalBoost-Website-Source-Code.pdf`](docs/LocalBoost-Website-Source-Code.pdf)** contains:

1. **Cover page**
2. **Home page layout** — a wireframe of all nine sections plus a section-by-section guide
3. **Rendered home page preview** — full-page screenshots of the finished site
4. **Full source code** — `index.html`, `styles.css`, and `script.js` with line numbers

## The Website

Open `website/index.html` in any browser — no build step, no dependencies.

```
website/
├── index.html      # Home page markup (header, hero, tools, pricing, CTA, footer)
├── css/styles.css  # Responsive stylesheet (desktop / tablet / mobile)
└── js/script.js    # Mobile nav, animated counters, scroll-spy nav, CTA form
```

Home page sections: sticky header · hero with animated dashboard mock-up ·
trust bar · six SaaS tool cards · 3-step onboarding · pricing (Starter $29,
Growth $79, Pro $149) · testimonials · email-capture CTA band · footer.

## Regenerating the PDF

Requires Python 3, Pillow, and Google Chrome:

```bash
pip install pillow
python3 scripts/generate_pdf.py
```

The script screenshots the home page with headless Chrome, assembles the
document (layout wireframe + preview + code listings), and prints it to
`docs/LocalBoost-Website-Source-Code.pdf`.
