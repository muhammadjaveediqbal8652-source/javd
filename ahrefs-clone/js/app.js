/*
 * RankLab SEO Explorer — front-end app logic.
 * Renders an Ahrefs-style dashboard from the deterministic mock data engine.
 */
(function () {
  "use strict";

  const content = document.getElementById("content");
  const input = document.getElementById("domainInput");
  const modeSelect = document.getElementById("modeSelect");
  const form = document.getElementById("searchForm");
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");

  const state = {
    view: "dashboard",
    domain: "ahrefs.com",
    data: null,
    loading: false
  };

  const fmt = Charts.formatShort;
  const num = (n) => n.toLocaleString("en-US");

  function drColor(dr) {
    if (dr >= 70) return "#16a34a";
    if (dr >= 40) return "#0f6fff";
    if (dr >= 20) return "#f59e0b";
    return "#e11d48";
  }
  function kdColor(kd) {
    if (kd >= 70) return "#e11d48";
    if (kd >= 40) return "#f59e0b";
    if (kd >= 15) return "#0f6fff";
    return "#16a34a";
  }

  // A stable-ish "delta" derived from the last two months of a series.
  function trend(series) {
    if (!series || series.length < 2) return { pct: 0, up: true };
    const a = series[series.length - 2].value;
    const b = series[series.length - 1].value;
    const pct = a === 0 ? 0 : ((b - a) / a) * 100;
    return { pct: Math.abs(pct).toFixed(1), up: b >= a };
  }

  function deltaHtml(t) {
    const cls = t.up ? "up" : "down";
    const arrow = t.up ? "▲" : "▼";
    return `<span class="delta ${cls}">${arrow} ${t.pct}%</span> vs last month`;
  }

  /* ---------- View renderers ---------- */

  function statCard(label, value, series) {
    const t = trend(series);
    return `
      <div class="card stat">
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
        <div class="stat-foot">${deltaHtml(t)}</div>
      </div>`;
  }

  function domainChip() {
    return `<span class="domain-chip"><span class="dot"></span>${state.data.domain}</span>`;
  }

  function pageHead(title, sub) {
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">${title}</h1>
          <div class="page-sub">${sub}</div>
        </div>
        ${domainChip()}
      </div>`;
  }

  function renderDashboard() {
    const m = state.data.metrics;
    content.innerHTML = `
      ${pageHead("Overview", "Snapshot of organic performance and authority")}
      <div class="grid cols-4">
        ${drCard(m)}
        ${statCard("Backlinks", fmt(m.backlinks), state.data.refDomainSeries)}
        ${statCard("Referring domains", fmt(m.refDomains), state.data.refDomainSeries)}
        ${statCard("Organic traffic", fmt(m.organicTraffic), state.data.trafficSeries)}
      </div>

      <div class="grid cols-3 mt-16">
        <div class="card" style="grid-column: span 2;">
          <div class="card-head">
            <span class="card-title">Organic traffic (12 months)</span>
            <span class="card-hint">estimated monthly visits</span>
          </div>
          <div id="trafficChart"></div>
        </div>
        <div class="card">
          <div class="card-head"><span class="card-title">Backlink types</span></div>
          <div id="typeDonut" class="donut-wrap"></div>
        </div>
      </div>

      <div class="grid cols-2 mt-16">
        <div class="card">
          <div class="card-head"><span class="card-title">Referring domains growth</span></div>
          <div id="refChart"></div>
        </div>
        <div class="card">
          <div class="card-head"><span class="card-title">Traffic by country</span></div>
          <div id="countryList"></div>
        </div>
      </div>

      <div class="card mt-16">
        <div class="card-head">
          <span class="card-title">Top organic keywords</span>
          <span class="card-hint">${num(m.organicKeywords)} total</span>
        </div>
        ${keywordTable(state.data.keywords.slice(0, 6))}
      </div>
    `;

    Charts.areaChart(document.getElementById("trafficChart"), state.data.trafficSeries, { color: "#0f6fff" });
    Charts.areaChart(document.getElementById("refChart"), state.data.refDomainSeries, { color: "#7c3aed", height: 200 });
    renderTypeDonut();
    renderCountries();
  }

  function drCard(m) {
    return `
      <div class="card">
        <div class="stat-label">Domain Rating</div>
        <div class="gauge mt-16" style="margin-top:14px;">
          <div class="gauge-ring" style="--p:${m.dr}">
            <span class="gauge-num" style="color:${drColor(m.dr)}">${m.dr}</span>
          </div>
          <div class="gauge-info">
            <div class="stat-label">URL Rating</div>
            <div class="stat-value">${m.ur}</div>
          </div>
        </div>
      </div>`;
  }

  function renderTypeDonut() {
    const m = state.data.metrics;
    const parts = [
      { label: "Dofollow", value: m.dofollow, color: "#0f6fff" },
      { label: "Nofollow", value: m.nofollow, color: "#c7d2e5" }
    ];
    const wrap = document.getElementById("typeDonut");
    wrap.innerHTML = '<div id="donutSvg"></div><div class="donut-legend" id="donutLeg"></div>';
    Charts.donut(document.getElementById("donutSvg"), parts, { value: m.dofollow + "%", label: "dofollow" });
    document.getElementById("donutLeg").innerHTML = parts
      .map((p) => `<span><i style="background:${p.color}"></i>${p.label} <b>${p.value}%</b></span>`)
      .join("");
  }

  function renderCountries() {
    const el = document.getElementById("countryList");
    el.innerHTML = state.data.countries
      .map(
        (c) => `
        <div class="country-row">
          <span class="country-name">${c.name}</span>
          <span class="country-track"><span class="country-fill" style="width:${c.share}%"></span></span>
          <span class="country-val">${c.share}%</span>
        </div>`
      )
      .join("");
  }

  function drBadge(dr) {
    return `<span class="dr-badge" style="background:${drColor(dr)}">${dr}</span>`;
  }

  function keywordTable(rows) {
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Keyword</th>
              <th class="num">Position</th>
              <th class="num">Volume</th>
              <th>KD</th>
              <th class="num">CPC</th>
              <th class="num">Traffic</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (k) => `
              <tr>
                <td class="kw">${k.keyword}</td>
                <td class="num">${k.position}</td>
                <td class="num">${num(k.volume)}</td>
                <td>
                  <div class="kd-cell">
                    <span class="kd-bar"><span class="kd-fill" style="width:${k.kd}%;background:${kdColor(k.kd)}"></span></span>
                    <span>${k.kd}</span>
                  </div>
                </td>
                <td class="num">$${k.cpc}</td>
                <td class="num">${num(k.traffic)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  function renderSite() {
    const m = state.data.metrics;
    content.innerHTML = `
      ${pageHead("Site Explorer", "Full authority and traffic profile")}
      <div class="grid cols-4">
        ${drCard(m)}
        ${statCard("URL Rating", m.ur, null)}
        ${statCard("Backlinks", fmt(m.backlinks), state.data.refDomainSeries)}
        ${statCard("Ref. domains", fmt(m.refDomains), state.data.refDomainSeries)}
      </div>
      <div class="grid cols-4 mt-16">
        ${statCard("Organic keywords", fmt(m.organicKeywords), state.data.trafficSeries)}
        ${statCard("Organic traffic", fmt(m.organicTraffic), state.data.trafficSeries)}
        ${statCard("Traffic value", "$" + fmt(m.trafficValue), state.data.trafficSeries)}
        ${statCard("Paid keywords", num(Math.round(m.organicKeywords * 0.04)), null)}
      </div>
      <div class="card mt-16">
        <div class="card-head">
          <span class="card-title">Organic traffic & keyword growth</span>
          <span class="card-hint">last 12 months</span>
        </div>
        <div id="siteChart"></div>
      </div>
      <div class="grid cols-2 mt-16">
        <div class="card">
          <div class="card-head"><span class="card-title">Keyword positions</span></div>
          <div id="posDist"></div>
        </div>
        <div class="card">
          <div class="card-head"><span class="card-title">Traffic by country</span></div>
          <div id="countryList"></div>
        </div>
      </div>
    `;
    Charts.areaChart(document.getElementById("siteChart"), state.data.trafficSeries, { color: "#0f6fff", height: 240 });
    renderCountries();
    const pos = state.data.positions;
    Charts.distributionBar(document.getElementById("posDist"), [
      { label: "1-3", value: pos["1-3"], color: "#16a34a" },
      { label: "4-10", value: pos["4-10"], color: "#0f6fff" },
      { label: "11-20", value: pos["11-20"], color: "#7c3aed" },
      { label: "21-50", value: pos["21-50"], color: "#f59e0b" },
      { label: "51+", value: pos["51+"], color: "#c7d2e5" }
    ]);
  }

  function renderKeywords() {
    const m = state.data.metrics;
    content.innerHTML = `
      ${pageHead("Keywords Explorer", "Organic keyword rankings for the domain")}
      <div class="grid cols-4">
        ${statCard("Total keywords", fmt(m.organicKeywords), state.data.trafficSeries)}
        ${statCard("Top 3 positions", num(Math.round(m.organicKeywords * state.data.positions["1-3"] / 100)), null)}
        ${statCard("Est. traffic", fmt(m.organicTraffic), state.data.trafficSeries)}
        ${statCard("Traffic value", "$" + fmt(m.trafficValue), state.data.trafficSeries)}
      </div>
      <div class="card mt-16">
        <div class="card-head">
          <span class="card-title">Ranking keywords</span>
          <span class="card-hint">sorted by traffic</span>
        </div>
        ${keywordTable(state.data.keywords)}
      </div>`;
  }

  function renderBacklinks() {
    const m = state.data.metrics;
    content.innerHTML = `
      ${pageHead("Backlinks", "Referring pages pointing to the domain")}
      <div class="grid cols-4">
        ${statCard("Backlinks", fmt(m.backlinks), state.data.refDomainSeries)}
        ${statCard("Ref. domains", fmt(m.refDomains), state.data.refDomainSeries)}
        ${statCard("Dofollow", m.dofollow + "%", null)}
        ${statCard("Domain Rating", m.dr, null)}
      </div>
      <div class="card mt-16">
        <div class="card-head">
          <span class="card-title">Live backlinks</span>
          <span class="card-hint">${num(m.backlinks)} total</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>DR</th><th>Source page</th><th>Anchor</th><th>Type</th><th>First seen</th>
              </tr>
            </thead>
            <tbody>
              ${state.data.backlinkRows
                .map(
                  (b) => `
                <tr>
                  <td>${drBadge(b.dr)}</td>
                  <td><a class="link" href="${b.sourceUrl}" target="_blank" rel="noopener">${b.sourceUrl}</a></td>
                  <td>${b.anchor}</td>
                  <td><span class="pill ${b.type === "dofollow" ? "green" : "gray"}">${b.type}</span></td>
                  <td>${b.firstSeen}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderContent() {
    content.innerHTML = `
      ${pageHead("Top Pages", "Best performing pages by organic traffic")}
      <div class="card">
        <div class="card-head"><span class="card-title">Top pages</span></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>URL</th><th class="num">Traffic</th><th class="num">Keywords</th><th class="num">Traffic value</th>
              </tr>
            </thead>
            <tbody>
              ${state.data.topPages
                .map(
                  (p) => `
                <tr>
                  <td><a class="link" href="https://${state.data.domain}${p.url}" target="_blank" rel="noopener">${p.url}</a></td>
                  <td class="num">${num(p.traffic)}</td>
                  <td class="num">${num(p.keywords)}</td>
                  <td class="num">$${num(p.value)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderAudit() {
    const a = state.data.audit;
    const scoreColor = a.score >= 90 ? "#16a34a" : a.score >= 70 ? "#f59e0b" : "#e11d48";
    content.innerHTML = `
      ${pageHead("Site Audit", "Technical health of the crawled site")}
      <div class="grid cols-2">
        <div class="card">
          <div class="card-head"><span class="card-title">Health score</span></div>
          <div class="audit-score">
            <div class="gauge-ring" style="--p:${a.score};width:110px;height:110px;background:conic-gradient(${scoreColor} calc(${a.score}*1%), #eef1f6 0)">
              <span class="gauge-num" style="color:${scoreColor}">${a.score}</span>
            </div>
            <div>
              <div class="page-sub">${num(a.crawled)} URLs crawled</div>
              <div class="stat-foot" style="margin-top:8px;">Last crawl: today</div>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><span class="card-title">Issues</span></div>
          <div class="audit-stats mt-16">
            <div class="audit-stat"><div class="n" style="color:#e11d48">${a.errors}</div><div class="l">Errors</div></div>
            <div class="audit-stat"><div class="n" style="color:#f59e0b">${a.warnings}</div><div class="l">Warnings</div></div>
            <div class="audit-stat"><div class="n" style="color:#0f6fff">${a.notices}</div><div class="l">Notices</div></div>
          </div>
        </div>
      </div>
      <div class="card mt-16">
        <div class="card-head"><span class="card-title">Top issues</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Issue</th><th>Severity</th><th class="num">URLs affected</th></tr></thead>
            <tbody>
              ${auditIssues(a)}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function auditIssues(a) {
    const rows = [
      { name: "Pages with slow load speed", sev: "error", n: Math.round(a.errors * 0.6) },
      { name: "Missing meta description", sev: "warning", n: Math.round(a.warnings * 0.4) },
      { name: "Multiple H1 tags", sev: "warning", n: Math.round(a.warnings * 0.25) },
      { name: "Low word count", sev: "notice", n: Math.round(a.notices * 0.5) },
      { name: "Images missing alt text", sev: "notice", n: Math.round(a.notices * 0.35) },
      { name: "Broken internal links", sev: "error", n: Math.round(a.errors * 0.3) }
    ];
    const pill = { error: "green", warning: "blue", notice: "gray" };
    const color = { error: "#e11d48", warning: "#f59e0b", notice: "#0f6fff" };
    return rows
      .map(
        (r) => `
      <tr>
        <td class="kw">${r.name}</td>
        <td><span class="pill" style="background:${color[r.sev]}22;color:${color[r.sev]}">${r.sev}</span></td>
        <td class="num">${num(r.n)}</td>
      </tr>`
      )
      .join("");
  }

  function renderCompetitors() {
    content.innerHTML = `
      ${pageHead("Competitors", "Domains competing for the same keywords")}
      <div class="card">
        <div class="card-head"><span class="card-title">Competing domains</span></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Domain</th><th>DR</th><th class="num">Common keywords</th><th class="num">Traffic</th></tr>
            </thead>
            <tbody>
              ${state.data.competitors
                .map(
                  (c) => `
                <tr>
                  <td class="kw">${c.domain}</td>
                  <td>${drBadge(c.dr)}</td>
                  <td class="num">${num(c.commonKeywords)}</td>
                  <td class="num">${fmt(c.traffic)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  const views = {
    dashboard: renderDashboard,
    site: renderSite,
    keywords: renderKeywords,
    backlinks: renderBacklinks,
    content: renderContent,
    audit: renderAudit,
    competitors: renderCompetitors
  };

  /* ---------- Orchestration ---------- */

  function render() {
    if (state.loading) {
      content.innerHTML = '<div class="spinner"></div>';
      return;
    }
    (views[state.view] || renderDashboard)();
  }

  function analyze(domain) {
    state.loading = true;
    render();
    // Simulate a network round-trip so the loading state is visible.
    setTimeout(() => {
      state.domain = MockSEO.cleanDomain(domain);
      state.data = MockSEO.generate(state.domain);
      state.loading = false;
      input.value = state.domain;
      render();
    }, 450);
  }

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".nav-item").forEach((n) => {
      n.classList.toggle("active", n.dataset.view === view);
    });
    render();
  }

  document.querySelectorAll(".nav-item").forEach((n) => {
    n.addEventListener("click", (e) => {
      e.preventDefault();
      setView(n.dataset.view);
      sidebar.classList.remove("open");
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) analyze(v);
  });

  menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));

  // Boot.
  input.value = state.domain;
  state.data = MockSEO.generate(state.domain);
  render();
})();
