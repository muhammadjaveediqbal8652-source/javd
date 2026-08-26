/**
 * Demo data seed — realistic placeholder products, categories, users,
 * email templates and sample orders/reviews.
 *
 * Demo accounts:
 *   Admin:    admin@example.com / Admin1234!
 *   Customer: customer@example.com / Customer1234!
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const EMAIL_TEMPLATE_DEFAULTS = [
  { key: "account_registration", name: "Account Registration", subject: "Welcome to {{site_name}}!", body: "Hi {{name}},\n\nWelcome to {{site_name}}! Your account has been created successfully.\n\nYou can now browse our SEO services, place orders and track everything from your dashboard:\n{{dashboard_url}}\n\nIf you have any questions, just reply to this email.\n\n— The {{site_name}} Team" },
  { key: "order_placed", name: "Order Placed", subject: "Order {{order_number}} received", body: "Hi {{name}},\n\nThank you for your order! We've received order {{order_number}} totaling {{total}}.\n\nAs soon as your payment is confirmed we'll start working on your campaign.\n\nTrack your order here: {{order_url}}\n\n— The {{site_name}} Team" },
  { key: "payment_successful", name: "Payment Successful", subject: "Payment confirmed for order {{order_number}}", body: "Hi {{name}},\n\nYour payment of {{total}} for order {{order_number}} has been confirmed.\n\nOur team is now reviewing your campaign details and will begin work shortly.\n\nTrack your order here: {{order_url}}\n\n— The {{site_name}} Team" },
  { key: "order_processing", name: "Order Processing", subject: "Order {{order_number}} is now in progress", body: "Hi {{name}},\n\nGood news — our link building team has started working on order {{order_number}}.\n\nYou'll receive another update as soon as your order is completed.\n\nTrack your order here: {{order_url}}\n\n— The {{site_name}} Team" },
  { key: "order_completed", name: "Order Completed", subject: "Order {{order_number}} is complete", body: "Hi {{name}},\n\nYour order {{order_number}} has been completed!\n\n{{delivery_info}}\n\nYou can view the full delivery report in your dashboard: {{order_url}}\n\nWe'd love to hear your feedback — leave a review from your order page.\n\n— The {{site_name}} Team" },
  { key: "order_cancelled", name: "Order Cancelled", subject: "Order {{order_number}} has been cancelled", body: "Hi {{name}},\n\nYour order {{order_number}} has been cancelled.\n\nIf you believe this was a mistake or have questions, please contact us at {{contact_email}}.\n\n— The {{site_name}} Team" },
  { key: "refund_processed", name: "Refund Processed", subject: "Refund processed for order {{order_number}}", body: "Hi {{name}},\n\nA refund of {{total}} for order {{order_number}} has been processed. Depending on your payment provider it may take 5–10 business days to appear on your statement.\n\n— The {{site_name}} Team" },
  { key: "password_reset", name: "Password Reset", subject: "Reset your {{site_name}} password", body: "Hi {{name}},\n\nWe received a request to reset your password. Click the link below to choose a new one (valid for 1 hour):\n\n{{reset_url}}\n\nIf you didn't request this, you can safely ignore this email.\n\n— The {{site_name}} Team" },
];

const GUEST_POST_FIELDS = [
  { key: "target_website_url", label: "Target Website URL", type: "url", required: true, placeholder: "https://yourwebsite.com" },
  { key: "anchor_text", label: "Anchor Text", type: "text", required: true, placeholder: "Exact anchor text for your link" },
  { key: "primary_keyword", label: "Primary Keyword", type: "text", required: true, placeholder: "e.g. best running shoes" },
  { key: "preferred_topic", label: "Preferred Topic", type: "text", required: false, placeholder: "Topic for the article" },
  { key: "business_description", label: "Website / Business Description", type: "textarea", required: false, placeholder: "Tell us about your website and business" },
  { key: "content_brief", label: "Content Brief / Files", type: "file", required: false, helpText: "Upload a brief, keyword list, or other documents" },
];

const BACKLINK_FIELDS = [
  { key: "target_website_url", label: "Website URL", type: "url", required: true, placeholder: "https://yourwebsite.com" },
  { key: "target_page_url", label: "Target URLs", type: "textarea", required: true, placeholder: "One target URL per line" },
  { key: "primary_keyword", label: "Keywords", type: "textarea", required: true, placeholder: "One keyword per line" },
  { key: "anchor_text", label: "Anchor Text", type: "text", required: true, placeholder: "Preferred anchor text" },
  { key: "special_instructions", label: "Special Instructions", type: "textarea", required: false, placeholder: "Anything else we should know" },
];

const NICHE_EDIT_FIELDS = [
  { key: "target_website_url", label: "Target Website URL", type: "url", required: true, placeholder: "https://yourwebsite.com" },
  { key: "destination_url", label: "Destination URL", type: "url", required: true, placeholder: "Page the link should point to" },
  { key: "anchor_text", label: "Anchor Text", type: "text", required: true, placeholder: "Exact anchor text" },
  { key: "primary_keyword", label: "Primary Keyword", type: "text", required: true, placeholder: "Main keyword" },
];

const PACKAGE_FIELDS = [
  { key: "target_website_url", label: "Target Website URL", type: "url", required: true, placeholder: "https://yourwebsite.com" },
  { key: "target_page_url", label: "Target Page URL", type: "url", required: false, placeholder: "https://yourwebsite.com/page" },
  { key: "primary_keyword", label: "Primary Keyword", type: "text", required: true, placeholder: "Main keyword to rank for" },
  { key: "secondary_keywords", label: "Secondary Keywords", type: "textarea", required: false, placeholder: "One keyword per line" },
  { key: "anchor_text", label: "Anchor Text", type: "text", required: true, placeholder: "Preferred anchor text" },
  { key: "business_description", label: "Website / Business Description", type: "textarea", required: true, placeholder: "Tell us about your website and goals" },
  { key: "special_instructions", label: "Special Instructions", type: "textarea", required: false },
  { key: "content_brief", label: "Supporting Files", type: "file", required: false, helpText: "Keyword lists, briefs, spreadsheets" },
];

async function main() {
  console.log("Seeding database…");

  // --- Users ---
  const admin = await db.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Site Admin",
      email: "admin@example.com",
      passwordHash: await bcrypt.hash("Admin1234!", 12),
      role: "ADMIN",
    },
  });

  const customer = await db.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "customer@example.com",
      passwordHash: await bcrypt.hash("Customer1234!", 12),
      role: "CUSTOMER",
      billingCompany: "Acme Digital LLC",
      billingAddress: "123 Market Street",
      billingCity: "Austin",
      billingCountry: "United States",
      billingPostcode: "78701",
    },
  });

  const reviewers = [] as { id: string; name: string }[];
  for (const name of ["Sarah Mitchell", "James Carter", "Elena Petrova", "Marcus Lee"]) {
    const email = `${name.toLowerCase().replace(/\s/g, ".")}@example.com`;
    const user = await db.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        passwordHash: await bcrypt.hash("Reviewer1234!", 12),
        role: "CUSTOMER",
      },
    });
    reviewers.push({ id: user.id, name });
  }

  // --- Categories ---
  const categoryData = [
    { name: "Guest Posts", slug: "guest-posts", description: "Editorial guest post placements on real, traffic-rich websites in your niche.", sortOrder: 1 },
    { name: "Backlinks", slug: "backlinks", description: "High-authority backlink packages built through 100% manual outreach.", sortOrder: 2 },
    { name: "Niche Edits", slug: "niche-edits", description: "Contextual links added to existing, aged articles that already rank.", sortOrder: 3 },
    { name: "Link Insertions", slug: "link-insertions", description: "Natural link insertions into relevant published content.", sortOrder: 4 },
    { name: "SEO Packages", slug: "seo-packages", description: "Complete monthly link building campaigns managed end-to-end.", sortOrder: 5 },
    { name: "Other SEO Services", slug: "other-seo-services", description: "Supporting SEO services: audits, citations and more.", sortOrder: 6 },
  ];
  const categories: Record<string, string> = {};
  for (const c of categoryData) {
    const cat = await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
    categories[c.slug] = cat.id;
  }

  // --- Products ---
  const products = [
    {
      name: "Premium Guest Post",
      slug: "premium-guest-post",
      shortDescription: "A high-quality guest post with a DoFollow backlink on a real website with genuine organic traffic.",
      description:
        "Our Premium Guest Post service places your brand on a real, manually vetted website in your niche.\n\nWe handle everything end-to-end: outreach, topic ideation, professional content writing (800+ words), and permanent placement with a natural DoFollow link to your target page.\n\nEvery placement site is checked for genuine organic traffic, clean link profiles and editorial quality — no PBNs, no link farms, ever.\n\nAfter delivery you receive a full report with the live URL so you can verify the placement instantly.",
      price: 9900,
      salePrice: null as number | null,
      categoryId: categories["guest-posts"],
      deliveryDaysMin: 5,
      deliveryDaysMax: 10,
      linkType: "GUEST_POST" as const,
      domainAuthority: 30,
      domainRating: 40,
      organicTraffic: 5000,
      spamScore: 2,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 1,
      guestPostsCount: 1,
      featured: true,
      whatsIncluded: ["1 Guest Post", "DoFollow backlink", "Real website with organic traffic", "Permanent placement", "12-month link warranty", "800+ word professional article", "Full delivery report"],
      requirements: "Please provide your target URL, preferred anchor text and primary keyword at checkout. We'll handle topic ideation and writing.",
      seoTitle: "Premium Guest Post Service — Real Websites, DoFollow Links",
      seoDescription: "Buy a premium guest post on a real DA 30+ website with genuine organic traffic. DoFollow link, permanent placement, 12-month warranty.",
      campaignFields: GUEST_POST_FIELDS,
      salesCount: 152,
    },
    {
      name: "High Authority Guest Post",
      slug: "high-authority-guest-post",
      shortDescription: "Guest post placement on a DA 50+ / DR 60+ authority website with 20k+ monthly organic visitors.",
      description:
        "Get placed on a true authority website. Our High Authority Guest Post targets premium publications with DA 50+, DR 60+ and at least 20,000 monthly organic visitors.\n\nIncludes senior-level content writing (1,200+ words), editorial review, and a permanent DoFollow link. Ideal for competitive niches where standard placements aren't enough.\n\nEach order includes a detailed placement report with site metrics, live URL and indexing status.",
      price: 19900,
      salePrice: null,
      categoryId: categories["guest-posts"],
      deliveryDaysMin: 7,
      deliveryDaysMax: 14,
      linkType: "GUEST_POST" as const,
      domainAuthority: 50,
      domainRating: 60,
      organicTraffic: 20000,
      spamScore: 1,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 1,
      guestPostsCount: 1,
      featured: true,
      whatsIncluded: ["1 Guest Post on DA 50+ site", "DR 60+ / 20k+ monthly traffic", "1,200+ word expert article", "DoFollow backlink", "Permanent placement", "12-month link warranty", "Detailed metrics report"],
      requirements: "Competitive niches welcome. Provide your target URL, anchor text and primary keyword. Restricted niches (casino, adult, pharma) are not accepted for this product.",
      seoTitle: "High Authority Guest Post — DA 50+ / DR 60+ Websites",
      seoDescription: "Premium guest post on a DA 50+, DR 60+ authority website with 20k+ organic visitors. Expert content, DoFollow link, 12-month warranty.",
      campaignFields: GUEST_POST_FIELDS,
      salesCount: 98,
    },
    {
      name: "10 High Quality Backlinks",
      slug: "10-high-quality-backlinks",
      shortDescription: "Ten manually built DoFollow backlinks from real DA 30+ websites, spread naturally over two weeks.",
      description:
        "A safe, effective backlink foundation for any website. We manually build 10 DoFollow backlinks from real websites with DA 30+ and verified organic traffic.\n\nLinks are placed contextually inside relevant content and drip-fed naturally over 7–14 days to keep your velocity profile clean.\n\nYou'll receive a complete spreadsheet report with every URL, anchor text and site metrics.",
      price: 14900,
      salePrice: null,
      categoryId: categories["backlinks"],
      deliveryDaysMin: 7,
      deliveryDaysMax: 14,
      linkType: "MIXED" as const,
      domainAuthority: 30,
      domainRating: 35,
      organicTraffic: 3000,
      spamScore: 3,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 10,
      guestPostsCount: 0,
      featured: true,
      whatsIncluded: ["10 DoFollow backlinks", "DA 30+ real websites", "Contextual placements", "Natural drip-feed delivery", "Full spreadsheet report", "12-month link warranty"],
      requirements: "Provide your website URL, target pages, keywords and preferred anchor texts. We recommend a natural anchor mix.",
      seoTitle: "10 High Quality Backlinks — DA 30+ DoFollow Links",
      seoDescription: "Buy 10 manually built DoFollow backlinks from real DA 30+ websites. Contextual placements, natural delivery, full report, 12-month warranty.",
      campaignFields: BACKLINK_FIELDS,
      salesCount: 210,
    },
    {
      name: "25 Backlink Package",
      slug: "25-backlink-package",
      shortDescription: "Twenty-five contextual DoFollow backlinks with a natural anchor mix — our best-value link building bundle.",
      description:
        "Our best-value bundle for growing sites. This package delivers 25 contextual DoFollow backlinks from a diverse set of real websites (DA 30–55).\n\nWe design a natural anchor text distribution (branded, naked, partial-match and exact-match) and deliver over 2–3 weeks for maximum safety.\n\nIncludes a strategy note, complete link report and indexing follow-up.",
      price: 29900,
      salePrice: 24900,
      categoryId: categories["backlinks"],
      deliveryDaysMin: 14,
      deliveryDaysMax: 21,
      linkType: "MIXED" as const,
      domainAuthority: 30,
      domainRating: 40,
      organicTraffic: 3000,
      spamScore: 3,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 25,
      guestPostsCount: 0,
      featured: false,
      whatsIncluded: ["25 DoFollow backlinks", "DA 30–55 website mix", "Natural anchor distribution", "Strategy note included", "Drip-feed over 2–3 weeks", "Complete link report", "12-month link warranty"],
      requirements: "Provide your website URL, up to 5 target pages and your keyword list. Our team will propose the anchor distribution before building.",
      seoTitle: "25 Backlink Package — Contextual DoFollow Links Bundle",
      seoDescription: "25 contextual DoFollow backlinks from real DA 30–55 websites with a natural anchor mix. Save with our best-value link building bundle.",
      campaignFields: BACKLINK_FIELDS,
      salesCount: 87,
    },
    {
      name: "Premium Niche Edit",
      slug: "premium-niche-edit",
      shortDescription: "Your link inserted into an existing, aged article that already ranks — instant relevance and authority.",
      description:
        "Niche edits (also called curated links) place your link inside existing, indexed articles that already have age, authority and rankings.\n\nWe reach out to real site owners in your niche and negotiate a contextual DoFollow link within relevant content — no new content needed, faster impact.\n\nEvery placement is on a real website with verified traffic. You receive the live URL and site metrics in your delivery report.",
      price: 12900,
      salePrice: null,
      categoryId: categories["niche-edits"],
      deliveryDaysMin: 5,
      deliveryDaysMax: 10,
      linkType: "NICHE_EDIT" as const,
      domainAuthority: 35,
      domainRating: 45,
      organicTraffic: 8000,
      spamScore: 2,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 1,
      guestPostsCount: 0,
      featured: true,
      whatsIncluded: ["1 Niche Edit link", "Placed in aged, indexed content", "DA 35+ / DR 45+ website", "DoFollow & contextual", "Permanent placement", "12-month link warranty"],
      requirements: "Provide your destination URL and preferred anchor text. We'll match your link to the most relevant existing article in our vetted inventory.",
      seoTitle: "Premium Niche Edit — Curated Links in Aged Content",
      seoDescription: "Buy a premium niche edit: your DoFollow link inserted into an existing aged article on a real DA 35+ website. Fast, safe, permanent.",
      campaignFields: NICHE_EDIT_FIELDS,
      salesCount: 134,
    },
    {
      name: "Contextual Link Insertion",
      slug: "contextual-link-insertion",
      shortDescription: "A natural DoFollow link inserted into relevant published content on a real website.",
      description:
        "Our Link Insertion service adds your link naturally into already-published, topically relevant content.\n\nUnlike automated placements, every insertion is negotiated manually with the site owner and placed where it genuinely helps readers — which is exactly what search engines reward.\n\nDelivery includes the live URL, surrounding context and full site metrics.",
      price: 8900,
      salePrice: 6900,
      categoryId: categories["link-insertions"],
      deliveryDaysMin: 3,
      deliveryDaysMax: 7,
      linkType: "LINK_INSERTION" as const,
      domainAuthority: 25,
      domainRating: 30,
      organicTraffic: 2000,
      spamScore: 4,
      dofollow: true,
      warrantyMonths: 6,
      backlinksCount: 1,
      guestPostsCount: 0,
      featured: false,
      whatsIncluded: ["1 contextual link insertion", "Manually negotiated placement", "DoFollow link", "Topically relevant content", "6-month link warranty", "Fast 3–7 day delivery"],
      requirements: "Provide your destination URL and anchor text. Broad niches deliver fastest.",
      seoTitle: "Contextual Link Insertion — Natural DoFollow Placements",
      seoDescription: "Natural DoFollow link insertion into relevant published content on real websites. Manually negotiated, fast delivery, 6-month warranty.",
      campaignFields: NICHE_EDIT_FIELDS,
      salesCount: 76,
    },
    {
      name: "SEO Starter Package",
      slug: "seo-starter-package",
      shortDescription: "A complete managed link building campaign: guest posts, niche edits and foundation links in one bundle.",
      description:
        "Everything a new or growing website needs in one managed campaign.\n\nThe SEO Starter Package combines 2 premium guest posts, 3 niche edits and 10 foundation backlinks — planned, built and reported by our senior team over 30 days.\n\nWe start with a mini link-gap analysis of your niche, design a safe anchor strategy, then execute with weekly progress updates. You finish with a complete report and a clear roadmap for the next phase.",
      price: 49900,
      salePrice: null,
      categoryId: categories["seo-packages"],
      deliveryDaysMin: 21,
      deliveryDaysMax: 30,
      linkType: "MIXED" as const,
      domainAuthority: 30,
      domainRating: 40,
      organicTraffic: 5000,
      spamScore: 2,
      dofollow: true,
      warrantyMonths: 12,
      backlinksCount: 15,
      guestPostsCount: 2,
      featured: true,
      whatsIncluded: ["2 Premium Guest Posts", "3 Niche Edits", "10 foundation backlinks", "Mini link-gap analysis", "Anchor strategy design", "Weekly progress updates", "Complete campaign report", "12-month link warranty"],
      requirements: "Best for websites 3+ months old. Provide your site URL, main keywords and business description — our strategist handles the rest.",
      seoTitle: "SEO Starter Package — Managed Link Building Campaign",
      seoDescription: "Complete managed link building: 2 guest posts, 3 niche edits, 10 backlinks, strategy and reporting. The perfect SEO starter campaign.",
      campaignFields: PACKAGE_FIELDS,
      salesCount: 45,
    },
    {
      name: "Local Citation Building (50 Citations)",
      slug: "local-citation-building",
      shortDescription: "50 accurate local citations on top directories to boost your local SEO and map pack rankings.",
      description:
        "Consistent NAP citations remain a core local ranking factor. We manually create or fix 50 citations on the most trusted general and niche directories for your country.\n\nIncludes duplicate cleanup, a full login/report spreadsheet and ongoing consistency checks.",
      price: 7900,
      salePrice: null,
      categoryId: categories["other-seo-services"],
      deliveryDaysMin: 7,
      deliveryDaysMax: 14,
      linkType: "DIRECTORY" as const,
      domainAuthority: null,
      domainRating: null,
      organicTraffic: null,
      spamScore: null,
      dofollow: false,
      warrantyMonths: 6,
      backlinksCount: 50,
      guestPostsCount: 0,
      featured: false,
      whatsIncluded: ["50 local citations", "Top general & niche directories", "NAP consistency check", "Duplicate cleanup", "Full report with logins"],
      requirements: "Provide your exact business name, address, phone and website (NAP). Local businesses only.",
      seoTitle: "Local Citation Building — 50 Accurate Citations",
      seoDescription: "50 manually built local citations on trusted directories. Boost local SEO and map pack rankings with consistent NAP data.",
      campaignFields: [
        { key: "target_website_url", label: "Business Website URL", type: "url", required: true, placeholder: "https://yourbusiness.com" },
        { key: "business_description", label: "Business Name, Address & Phone (NAP)", type: "textarea", required: true, placeholder: "Exactly as it should appear in directories" },
        { key: "special_instructions", label: "Special Instructions", type: "textarea", required: false },
      ],
      salesCount: 33,
    },
  ];

  const productIds: Record<string, string> = {};
  for (const p of products) {
    const { campaignFields, ...rest } = p;
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: { ...rest, campaignFields },
      create: { ...rest, status: "ACTIVE", campaignFields },
    });
    productIds[p.slug] = product.id;
  }

  // --- Email templates ---
  for (const t of EMAIL_TEMPLATE_DEFAULTS) {
    await db.emailTemplate.upsert({
      where: { key: t.key },
      update: {},
      create: { key: t.key, name: t.name, subject: t.subject, body: t.body },
    });
  }

  // --- Coupons ---
  await db.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: "PERCENTAGE",
      value: 10,
      active: true,
      usageLimit: 500,
      minOrderAmount: 5000,
    },
  });
  await db.coupon.upsert({
    where: { code: "SAVE25" },
    update: {},
    create: {
      code: "SAVE25",
      type: "FIXED",
      value: 2500,
      active: true,
      minOrderAmount: 20000,
    },
  });

  // --- Demo completed orders + verified reviews (for homepage testimonials) ---
  const reviewSeeds = [
    { reviewer: 0, slug: "premium-guest-post", rating: 5, title: "Rankings moved within 3 weeks", content: "The placement was on a genuinely good site with real traffic. Our target page moved from position 14 to 6 within three weeks. Communication was excellent throughout." },
    { reviewer: 1, slug: "10-high-quality-backlinks", rating: 5, title: "Clean links, great reporting", content: "Every link was contextual and on a real site — I checked each one. The spreadsheet report made it easy to verify. Will order the 25-pack next." },
    { reviewer: 2, slug: "premium-niche-edit", rating: 4, title: "Fast and effective", content: "Link went live in 6 days inside an aged article that already ranked. Referral traffic started almost immediately. Solid value for the price." },
    { reviewer: 3, slug: "seo-starter-package", rating: 5, title: "Exactly what our new site needed", content: "The strategy notes alone were worth it. Weekly updates kept us informed and the final report was agency-grade. Our DR went from 8 to 21 during the campaign." },
    { reviewer: 0, slug: "high-authority-guest-post", rating: 5, title: "Premium placement, premium results", content: "Placed on a DR 64 site with real editorial standards. The article quality was outstanding and the link has already been indexed." },
  ];

  const existingDemoOrders = await db.order.count({ where: { billingEmail: "reviews@example.com" } });
  if (existingDemoOrders === 0) {
    for (let i = 0; i < reviewSeeds.length; i++) {
      const seed = reviewSeeds[i];
      const reviewer = reviewers[seed.reviewer];
      const productId = productIds[seed.slug];
      const product = products.find((p) => p.slug === seed.slug)!;
      const price = product.salePrice ?? product.price;

      const order = await db.order.create({
        data: {
          orderNumber: `SM-DEMO-${String(i + 1).padStart(4, "0")}`,
          userId: reviewer.id,
          subtotal: price,
          total: price,
          currency: "USD",
          paymentStatus: "COMPLETED",
          status: "COMPLETED",
          billingName: reviewer.name,
          billingEmail: "reviews@example.com",
          paidAt: new Date(Date.now() - (30 - i * 3) * 24 * 3600 * 1000),
          completedAt: new Date(Date.now() - (20 - i * 3) * 24 * 3600 * 1000),
          items: {
            create: {
              productId,
              productName: product.name,
              productSlug: product.slug,
              unitPrice: price,
              quantity: 1,
              lineTotal: price,
            },
          },
        },
      });

      await db.review.create({
        data: {
          userId: reviewer.id,
          productId,
          orderId: order.id,
          rating: seed.rating,
          title: seed.title,
          content: seed.content,
          status: "APPROVED",
        },
      });
    }
  }

  console.log("Seed complete.");
  console.log("  Admin:    admin@example.com / Admin1234!");
  console.log("  Customer: customer@example.com / Customer1234!");
  console.log(`  Users: admin ${admin.id}, customer ${customer.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
