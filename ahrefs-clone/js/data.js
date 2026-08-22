/*
 * Mock data engine for the SEO dashboard.
 * All metrics are generated deterministically from the domain name so that the
 * same domain always returns the same numbers (feels like a real backend).
 */

(function (global) {
  "use strict";

  // Simple deterministic hash from a string -> unsigned 32-bit int.
  function hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Seeded pseudo-random generator (mulberry32).
  function seeded(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rand, arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  function between(rand, min, max) {
    return Math.floor(rand() * (max - min + 1)) + min;
  }

  function cleanDomain(input) {
    return String(input || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/.*$/, "")
      .replace(/\s+/g, "");
  }

  const KEYWORD_TEMPLATES = [
    "best {n}", "{n} review", "{n} pricing", "how to use {n}", "{n} alternatives",
    "{n} vs competitors", "cheap {n}", "{n} discount", "{n} tutorial", "{n} login",
    "buy {n}", "{n} free trial", "{n} for beginners", "top {n} tools", "{n} api",
    "{n} coupon", "{n} demo", "{n} features", "{n} vs premium", "download {n}"
  ];

  const NICHE_WORDS = [
    "seo", "backlink", "keyword", "analytics", "marketing", "traffic",
    "ranking", "audit", "domain", "content", "outreach", "serp"
  ];

  const COUNTRIES = [
    { code: "US", name: "United States", share: 0 },
    { code: "IN", name: "India", share: 0 },
    { code: "GB", name: "United Kingdom", share: 0 },
    { code: "DE", name: "Germany", share: 0 },
    { code: "BR", name: "Brazil", share: 0 },
    { code: "CA", name: "Canada", share: 0 }
  ];

  const TLDS = [".com", ".net", ".org", ".io", ".co", ".dev", ".shop", ".blog"];
  const ANCHORS = [
    "click here", "read more", "official site", "learn more", "homepage",
    "best tool", "visit website", "source", "reference", "check it out"
  ];

  function buildMonthlySeries(rand, base, months) {
    const out = [];
    let value = base * (0.55 + rand() * 0.2);
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const drift = 1 + (rand() - 0.35) * 0.18;
      value = Math.max(base * 0.2, value * drift);
      out.push({
        label: d.toLocaleString("en", { month: "short", year: "2-digit" }),
        value: Math.round(value)
      });
    }
    return out;
  }

  function generate(domainInput) {
    const domain = cleanDomain(domainInput) || "example.com";
    const seed = hash(domain);
    const rand = seeded(seed);

    const dr = between(rand, 12, 92);
    const ur = Math.max(5, Math.min(100, dr + between(rand, -18, 12)));
    const refDomains = between(rand, 80, 90000) + Math.round(dr * dr * 6);
    const backlinks = refDomains * between(rand, 3, 42);
    const organicKeywords = between(rand, 200, 120000) + dr * 400;
    const organicTraffic = Math.round(organicKeywords * (0.3 + rand() * 2.4));
    const trafficValue = Math.round(organicTraffic * (0.4 + rand() * 3.2));

    // Traffic + referring domains over the last 12 months.
    const trafficSeries = buildMonthlySeries(rand, organicTraffic, 12);
    const refDomainSeries = buildMonthlySeries(rand, refDomains, 12);

    // Backlink type distribution.
    const dofollow = 40 + Math.round(rand() * 45);
    const nofollow = 100 - dofollow;

    // Keyword position buckets.
    const positions = {
      "1-3": between(rand, 5, 30),
      "4-10": between(rand, 10, 35),
      "11-20": between(rand, 15, 40),
      "21-50": between(rand, 15, 45),
      "51+": 0
    };
    const usedPct = positions["1-3"] + positions["4-10"] + positions["11-20"] + positions["21-50"];
    positions["51+"] = Math.max(0, 100 - usedPct);

    // Organic keyword rows.
    const brand = domain.split(".")[0];
    const keywords = [];
    const kwCount = 12;
    for (let i = 0; i < kwCount; i++) {
      const template = KEYWORD_TEMPLATES[(seed + i * 7) % KEYWORD_TEMPLATES.length];
      const noun = i % 3 === 0 ? brand : pick(rand, NICHE_WORDS);
      keywords.push({
        keyword: template.replace("{n}", noun),
        position: between(rand, 1, 60),
        volume: between(rand, 100, 210000),
        kd: between(rand, 1, 92),
        cpc: (rand() * 12).toFixed(2),
        traffic: between(rand, 5, 24000)
      });
    }
    keywords.sort((a, b) => b.traffic - a.traffic);

    // Backlink rows.
    const backlinkRows = [];
    for (let i = 0; i < 12; i++) {
      const src = pick(rand, NICHE_WORDS) + pick(rand, NICHE_WORDS) + pick(rand, TLDS);
      backlinkRows.push({
        sourceDomain: src,
        sourceUrl: "https://" + src + "/" + pick(rand, NICHE_WORDS) + "-" + between(rand, 1, 999),
        dr: between(rand, 4, 95),
        anchor: pick(rand, ANCHORS),
        type: rand() > (nofollow / 100) ? "dofollow" : "nofollow",
        firstSeen: new Date(Date.now() - between(rand, 5, 900) * 86400000)
          .toISOString()
          .slice(0, 10)
      });
    }
    backlinkRows.sort((a, b) => b.dr - a.dr);

    // Top pages.
    const topPages = [];
    for (let i = 0; i < 8; i++) {
      const slug = pick(rand, NICHE_WORDS) + "-" + pick(rand, NICHE_WORDS);
      topPages.push({
        url: "/" + slug,
        traffic: between(rand, 50, 40000),
        keywords: between(rand, 5, 3200),
        value: between(rand, 20, 60000)
      });
    }
    topPages.sort((a, b) => b.traffic - a.traffic);

    // Country distribution (normalised to 100%).
    const countries = COUNTRIES.map((c) => ({ ...c, share: rand() }));
    const total = countries.reduce((s, c) => s + c.share, 0);
    countries.forEach((c) => (c.share = Math.round((c.share / total) * 100)));
    countries.sort((a, b) => b.share - a.share);

    // Competing domains.
    const competitors = [];
    for (let i = 0; i < 5; i++) {
      const c = pick(rand, NICHE_WORDS) + pick(rand, NICHE_WORDS) + pick(rand, TLDS);
      competitors.push({
        domain: c,
        commonKeywords: between(rand, 20, 8000),
        dr: between(rand, 20, 95),
        traffic: between(rand, 500, 900000)
      });
    }
    competitors.sort((a, b) => b.commonKeywords - a.commonKeywords);

    // Health / audit score.
    const healthScore = between(rand, 55, 98);
    const audit = {
      score: healthScore,
      errors: between(rand, 0, 120),
      warnings: between(rand, 5, 400),
      notices: between(rand, 10, 900),
      crawled: between(rand, 200, 50000)
    };

    return {
      domain,
      generatedAt: new Date().toISOString(),
      metrics: {
        dr,
        ur,
        backlinks,
        refDomains,
        organicKeywords,
        organicTraffic,
        trafficValue,
        dofollow,
        nofollow
      },
      trafficSeries,
      refDomainSeries,
      positions,
      keywords,
      backlinkRows,
      topPages,
      countries,
      competitors,
      audit
    };
  }

  global.MockSEO = { generate, cleanDomain };
})(window);
