/*
 * Tiny self-contained SVG chart helpers. No external dependencies so the whole
 * thing runs offline from a zip.
 */
(function (global) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function el(name, attrs) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  function formatShort(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
  }

  // Area / line chart from [{label, value}].
  function areaChart(container, series, options) {
    options = options || {};
    const color = options.color || "#0f6fff";
    container.innerHTML = "";
    const w = container.clientWidth || 600;
    const h = options.height || 220;
    const padX = 34;
    const padY = 24;
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h });

    const values = series.map((d) => d.value);
    const max = Math.max.apply(null, values) * 1.1 || 1;
    const min = 0;
    const stepX = (w - padX * 2) / Math.max(1, series.length - 1);
    const scaleY = (v) => h - padY - ((v - min) / (max - min)) * (h - padY * 2);

    // Gridlines + y labels.
    for (let i = 0; i <= 3; i++) {
      const v = (max / 3) * i;
      const y = scaleY(v);
      svg.appendChild(el("line", {
        x1: padX, y1: y, x2: w - padX, y2: y,
        stroke: "#eceff5", "stroke-width": 1
      }));
      const t = el("text", { x: 4, y: y + 4, fill: "#9aa4b2", "font-size": 10 });
      t.textContent = formatShort(Math.round(v));
      svg.appendChild(t);
    }

    let line = "";
    let area = "";
    series.forEach((d, i) => {
      const x = padX + stepX * i;
      const y = scaleY(d.value);
      line += (i === 0 ? "M" : "L") + x + " " + y + " ";
      area += (i === 0 ? "M" : "L") + x + " " + y + " ";
    });
    area += `L ${padX + stepX * (series.length - 1)} ${h - padY} L ${padX} ${h - padY} Z`;

    const gradId = "grad" + Math.random().toString(36).slice(2, 8);
    const defs = el("defs", {});
    const grad = el("linearGradient", { id: gradId, x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": color, "stop-opacity": 0.28 }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": color, "stop-opacity": 0 }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    svg.appendChild(el("path", { d: area, fill: `url(#${gradId})` }));
    svg.appendChild(el("path", { d: line, fill: "none", stroke: color, "stroke-width": 2.5, "stroke-linejoin": "round" }));

    // Points + x labels + hover tooltip.
    const tip = document.createElement("div");
    tip.className = "chart-tip";
    container.style.position = "relative";
    container.appendChild(tip);

    series.forEach((d, i) => {
      const x = padX + stepX * i;
      const y = scaleY(d.value);
      const dot = el("circle", { cx: x, cy: y, r: 3.5, fill: "#fff", stroke: color, "stroke-width": 2 });
      dot.style.cursor = "pointer";
      dot.addEventListener("mouseenter", () => {
        tip.style.display = "block";
        tip.style.left = x + "px";
        tip.style.top = y - 12 + "px";
        tip.innerHTML = `<strong>${formatShort(d.value)}</strong><span>${d.label}</span>`;
      });
      dot.addEventListener("mouseleave", () => (tip.style.display = "none"));
      svg.appendChild(dot);

      if (i % 2 === 0 || series.length <= 6) {
        const t = el("text", { x: x, y: h - 6, fill: "#9aa4b2", "font-size": 10, "text-anchor": "middle" });
        t.textContent = d.label;
        svg.appendChild(t);
      }
    });

    container.appendChild(svg);
  }

  // Horizontal stacked bar for a distribution like {label: pct}.
  function distributionBar(container, parts) {
    container.innerHTML = "";
    const bar = document.createElement("div");
    bar.className = "dist-bar";
    parts.forEach((p) => {
      const seg = document.createElement("div");
      seg.className = "dist-seg";
      seg.style.width = p.value + "%";
      seg.style.background = p.color;
      seg.title = `${p.label}: ${p.value}%`;
      bar.appendChild(seg);
    });
    container.appendChild(bar);

    const legend = document.createElement("div");
    legend.className = "dist-legend";
    parts.forEach((p) => {
      const item = document.createElement("span");
      item.innerHTML = `<i style="background:${p.color}"></i>${p.label} <b>${p.value}%</b>`;
      legend.appendChild(item);
    });
    container.appendChild(legend);
  }

  // Donut chart from [{label, value, color}].
  function donut(container, parts, centerLabel) {
    container.innerHTML = "";
    const size = 160;
    const r = 60;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;
    const total = parts.reduce((s, p) => s + p.value, 0) || 1;
    const svg = el("svg", { viewBox: `0 0 ${size} ${size}`, width: size, height: size });
    let offset = 0;
    parts.forEach((p) => {
      const frac = p.value / total;
      const len = frac * circ;
      const c = el("circle", {
        cx, cy, r,
        fill: "none",
        stroke: p.color,
        "stroke-width": 18,
        "stroke-dasharray": `${len} ${circ - len}`,
        "stroke-dashoffset": -offset,
        transform: `rotate(-90 ${cx} ${cy})`
      });
      svg.appendChild(c);
      offset += len;
    });
    if (centerLabel) {
      const t1 = el("text", { x: cx, y: cy - 2, "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: "#1a2233" });
      t1.textContent = centerLabel.value;
      const t2 = el("text", { x: cx, y: cy + 16, "text-anchor": "middle", "font-size": 10, fill: "#9aa4b2" });
      t2.textContent = centerLabel.label;
      svg.appendChild(t1);
      svg.appendChild(t2);
    }
    container.appendChild(svg);
  }

  global.Charts = { areaChart, distributionBar, donut, formatShort };
})(window);
