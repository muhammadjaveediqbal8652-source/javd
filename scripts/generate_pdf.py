#!/usr/bin/env python3
"""Build LocalBoost-Website-Source-Code.pdf.

The PDF contains:
  1. Cover page
  2. Home page layout (wireframe + section guide)
  3. Rendered home page preview (headless Chrome screenshot)
  4. Full annotated source code (HTML, CSS, JS)

Requires: google-chrome (headless) and Pillow.
"""

import base64
import html
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
BUILD = ROOT / "docs" / "build"
PDF_OUT = ROOT / "docs" / "LocalBoost-Website-Source-Code.pdf"
# Copy served by the website's "Download PDF" buttons
PDF_SITE_COPY = SITE / "assets" / PDF_OUT.name

CHROME = "/usr/bin/google-chrome-stable"
CHROME_FLAGS = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--user-data-dir=/tmp/chrome-pdf-profile",
    "--virtual-time-budget=8000",
    "--timeout=30000",
]


def screenshot_homepage() -> Path:
    """Capture a full-page screenshot of the home page and trim the excess."""
    shot = BUILD / "homepage-full.png"
    subprocess.run(
        [CHROME, *CHROME_FLAGS,
         "--screenshot=" + str(shot),
         "--window-size=1440,7600",
         (SITE / "index.html").as_uri()],
        check=True, capture_output=True,
    )

    from PIL import Image

    img = Image.open(shot).convert("RGB")
    # Trim trailing blank rows left over from the oversized capture window.
    pixels = img.load()
    bottom = img.height
    while bottom > 1:
        row_colors = {pixels[x, bottom - 1] for x in range(0, img.width, 40)}
        if len(row_colors) > 1 or row_colors != {(255, 255, 255)}:
            break
        bottom -= 1
    img.crop((0, 0, img.width, bottom)).save(shot)
    return shot


def code_section(title: str, path: Path) -> str:
    lines = path.read_text().splitlines()
    numbered = "\n".join(
        f'<span class="ln">{i:>4}</span> {html.escape(line)}'
        for i, line in enumerate(lines, 1)
    )
    rel = path.relative_to(ROOT)
    return f"""
    <section class="code-file">
      <h2>{html.escape(title)}</h2>
      <p class="file-path">File: <code>{rel}</code> &nbsp;·&nbsp; {len(lines)} lines</p>
      <pre>{numbered}</pre>
    </section>
    """


def slice_screenshot(screenshot: Path) -> list[str]:
    """Split the tall page capture into page-sized slices (base64 PNGs)."""
    import io
    from PIL import Image

    img = Image.open(screenshot).convert("RGB")
    # A4 printable area is ~182 x 245 mm; keep slices slightly shorter so
    # each one (plus heading/caption) fits on a single PDF page.
    slice_h = int(img.width * 220 / 182)
    slices = []
    for top in range(0, img.height, slice_h):
        chunk = img.crop((0, top, img.width, min(top + slice_h, img.height)))
        buf = io.BytesIO()
        chunk.save(buf, format="PNG")
        slices.append(base64.b64encode(buf.getvalue()).decode())
    return slices


def build_document_html(screenshot: Path) -> Path:
    preview_pages = "".join(
        f"""
    <div class="page-break"></div>
    <section class="preview">
      <h2>Rendered Home Page Preview ({i}/{{total}})</h2>
      <img src="data:image/png;base64,{b64}" alt="Home page part {i}">
      <p class="caption">Full home page rendered at 1440 px viewport width — part {i} of {{total}}.</p>
    </section>"""
        for i, b64 in enumerate(slice_screenshot(screenshot), 1)
    )
    total = preview_pages.count('class="preview"')
    preview_pages = preview_pages.replace("{total}", str(total))

    html_code = code_section("1. Home Page Markup — index.html", SITE / "index.html")
    css_code = code_section("2. Stylesheet — styles.css", SITE / "css" / "styles.css")
    js_code = code_section("3. Interactions — script.js", SITE / "js" / "script.js")

    doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>LocalBoost — Website Source Code &amp; Home Page Layout</title>
<style>
  @page {{ size: A4; margin: 16mm 14mm; }}
  * {{ box-sizing: border-box; }}
  body {{ font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; line-height: 1.55; }}
  h1, h2, h3 {{ line-height: 1.25; }}
  .page-break {{ page-break-before: always; }}

  /* Cover */
  .cover {{ height: 250mm; display: flex; flex-direction: column; justify-content: center;
            text-align: center; }}
  .cover .mark {{ font-size: 52px; color: #2563eb; }}
  .cover h1 {{ font-size: 34px; margin: 10px 0 4px; }}
  .cover .sub {{ font-size: 17px; color: #64748b; max-width: 520px; margin: 6px auto; }}
  .cover .meta {{ margin-top: 40px; color: #94a3b8; font-size: 12px; }}
  .cover .chips {{ margin-top: 26px; }}
  .chip {{ display: inline-block; border: 1px solid #cbd5e1; border-radius: 999px;
           padding: 5px 14px; margin: 3px; font-size: 12px; color: #475569; }}

  /* Wireframe */
  .wire {{ border: 2px solid #94a3b8; border-radius: 8px; overflow: hidden; font-size: 10.5px; }}
  .wf-row {{ display: flex; border-bottom: 1px dashed #cbd5e1; }}
  .wf-row:last-child {{ border-bottom: none; }}
  .wf-box {{ flex: 1; padding: 9px 10px; border-right: 1px dashed #cbd5e1;
             background: #f8fafc; color: #334155; text-align: center; }}
  .wf-box:last-child {{ border-right: none; }}
  .wf-box b {{ display: block; color: #0f172a; font-size: 11px; }}
  .wf-hero {{ background: #eff6ff; padding: 16px 10px; }}
  .wf-cta {{ background: #2563eb; color: #fff; }}
  .wf-cta b {{ color: #fff; }}
  .wf-footer {{ background: #0f172a; color: #cbd5e1; }}
  .wf-footer b {{ color: #fff; }}

  table.layout-guide {{ width: 100%; border-collapse: collapse; font-size: 11.5px; margin-top: 14px; }}
  .layout-guide th, .layout-guide td {{ border: 1px solid #e2e8f0; padding: 6px 9px; text-align: left;
                                        vertical-align: top; }}
  .layout-guide th {{ background: #f1f5f9; }}

  /* Screenshot */
  .preview img {{ width: 100%; border: 1px solid #e2e8f0; border-radius: 6px; }}
  .caption {{ font-size: 11px; color: #64748b; text-align: center; margin-top: 6px; }}

  /* Code listings */
  .code-file h2 {{ font-size: 17px; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }}
  .file-path {{ font-size: 11.5px; color: #64748b; }}
  pre {{ background: #0f172a; color: #e2e8f0; border-radius: 8px; padding: 11px 12px;
         font-family: "Consolas", "Courier New", monospace; font-size: 8.4px;
         line-height: 1.45; white-space: pre-wrap; word-wrap: break-word; }}
  .ln {{ color: #64748b; user-select: none; }}
</style>
</head>
<body>

<div class="cover">
  <div class="mark">▲</div>
  <h1>LocalBoost</h1>
  <p class="sub"><strong>SaaS Tools for Local Business Growth</strong></p>
  <p class="sub">Website source code &amp; home page layout documentation</p>
  <div class="chips">
    <span class="chip">HTML5</span><span class="chip">CSS3</span><span class="chip">Vanilla JavaScript</span>
    <span class="chip">Responsive</span><span class="chip">No frameworks</span>
  </div>
  <p class="meta">Contents: Home Page Layout · Rendered Preview · index.html · styles.css · script.js</p>
</div>

<div class="page-break"></div>
<section>
  <h2>Home Page Layout</h2>
  <p>The home page is a single scrolling landing page composed of nine stacked sections.
     The wireframe below shows the structure top-to-bottom; the table that follows explains
     the purpose of each section.</p>

  <div class="wire">
    <div class="wf-row"><div class="wf-box"><b>HEADER (sticky)</b>Logo · Nav: Tools / How It Works / Pricing / Customers · Sign In · Start Free Trial</div></div>
    <div class="wf-row">
      <div class="wf-box wf-hero"><b>HERO — Left column</b>Badge · Headline · Sub-headline · CTA buttons · Trust points</div>
      <div class="wf-box wf-hero"><b>HERO — Right column</b>Animated dashboard mock-up (counters + bar chart)</div>
    </div>
    <div class="wf-row"><div class="wf-box"><b>TRUST BAR</b>“Powering growth for…” + 6 customer logos</div></div>
    <div class="wf-row">
      <div class="wf-box"><b>TOOLS</b>📍 Local SEO<br>💬 Messaging</div>
      <div class="wf-box"><b>3 × 2 grid</b>⭐ Reviews<br>📣 Campaigns</div>
      <div class="wf-box"><b>of cards</b>📅 Booking<br>📊 Analytics</div>
    </div>
    <div class="wf-row">
      <div class="wf-box"><b>STEP 1</b>Connect your business</div>
      <div class="wf-box"><b>STEP 2</b>Turn on your tools</div>
      <div class="wf-box"><b>STEP 3</b>Watch it grow</div>
    </div>
    <div class="wf-row">
      <div class="wf-box"><b>STARTER</b>$29/mo</div>
      <div class="wf-box"><b>GROWTH ★</b>$79/mo (featured)</div>
      <div class="wf-box"><b>PRO</b>$149/mo</div>
    </div>
    <div class="wf-row"><div class="wf-box"><b>TESTIMONIALS</b>3 customer quote cards</div></div>
    <div class="wf-row"><div class="wf-box wf-cta"><b>CALL-TO-ACTION BAND</b>Headline · Email input · “Get Started Free” button</div></div>
    <div class="wf-row"><div class="wf-box wf-footer"><b>FOOTER</b>Brand blurb · Product / Company / Support link columns · Copyright</div></div>
  </div>

  <table class="layout-guide">
    <tr><th>#</th><th>Section</th><th>Purpose</th></tr>
    <tr><td>1</td><td>Header / Navigation</td><td>Sticky top bar with brand, anchor navigation, sign-in and primary trial CTA. Collapses to a hamburger menu on mobile.</td></tr>
    <tr><td>2</td><td>Hero</td><td>Value proposition headline with two CTAs, plus an animated dashboard mock-up that counts up live stats when scrolled into view.</td></tr>
    <tr><td>3</td><td>Trust bar</td><td>Social proof strip listing recognizable local-business customers.</td></tr>
    <tr><td>4</td><td>Tools grid</td><td>The six SaaS tools (Local SEO, Reviews, Booking, Messaging, Campaigns, Analytics) as hoverable cards in a 3-column grid.</td></tr>
    <tr><td>5</td><td>How it works</td><td>Three numbered onboarding steps to reduce sign-up friction.</td></tr>
    <tr><td>6</td><td>Pricing</td><td>Three plan cards; the middle “Growth” plan is visually featured with a ribbon and scale-up.</td></tr>
    <tr><td>7</td><td>Testimonials</td><td>Three quote cards from local business owners.</td></tr>
    <tr><td>8</td><td>CTA band</td><td>Full-width gradient banner with a validated email capture form.</td></tr>
    <tr><td>9</td><td>Footer</td><td>Brand summary and three link columns (Product, Company, Support) plus copyright.</td></tr>
  </table>
</section>

{preview_pages}

<div class="page-break"></div>
<h1 style="font-size:22px;">Source Code</h1>
<p style="font-size:12px;color:#64748b;">Three files, no build step required — open
<code>website/index.html</code> in any browser to run the site.</p>
{html_code}
<div class="page-break"></div>
{css_code}
<div class="page-break"></div>
{js_code}

</body>
</html>"""

    doc_path = BUILD / "document.html"
    doc_path.write_text(doc)
    return doc_path


def print_to_pdf(doc_path: Path) -> None:
    subprocess.run(
        [CHROME, *CHROME_FLAGS,
         "--no-pdf-header-footer",
         "--print-to-pdf=" + str(PDF_OUT),
         doc_path.as_uri()],
        check=True, capture_output=True,
    )


def main() -> None:
    BUILD.mkdir(parents=True, exist_ok=True)
    print("1/3 Capturing home page screenshot…")
    shot = screenshot_homepage()
    print("2/3 Building document HTML…")
    doc = build_document_html(shot)
    print("3/3 Printing to PDF…")
    print_to_pdf(doc)
    PDF_SITE_COPY.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(PDF_OUT, PDF_SITE_COPY)
    print(f"Done: {PDF_OUT.relative_to(ROOT)} ({PDF_OUT.stat().st_size / 1024:.0f} KB)")
    print(f"Copied to: {PDF_SITE_COPY.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
