import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/seo";
import { LegalLayout } from "@/components/legal/legal-layout";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms governing your use of our SEO services marketplace.",
  alternates: { canonical: canonicalUrl("/terms") },
};

export default function TermsPage() {
  return (
    <LegalLayout title="Terms & Conditions" updated="August 2026">
      <section>
        <h2>1. Agreement</h2>
        <p>
          By creating an account or placing an order, you agree to these Terms & Conditions. If you
          do not agree, please do not use our services.
        </p>
      </section>
      <section>
        <h2>2. Services</h2>
        <p>
          We provide link building services including guest posts, backlinks, niche edits and link
          insertions. Delivery times shown on product pages are estimates in business days and
          begin once payment is confirmed and complete campaign details are received.
        </p>
      </section>
      <section>
        <h2>3. Customer responsibilities</h2>
        <ul>
          <li>Provide accurate campaign details (target URLs, anchors, keywords)</li>
          <li>Ensure you have the right to promote the submitted websites</li>
          <li>No illegal, adult, gambling, pharma or otherwise restricted niches unless the product explicitly allows them</li>
        </ul>
      </section>
      <section>
        <h2>4. Payments</h2>
        <p>
          Payments are processed securely by Paddle as merchant of record. Orders are confirmed and
          work begins only after verified payment. Prices are shown in USD unless stated otherwise
          and may be subject to applicable taxes at checkout.
        </p>
      </section>
      <section>
        <h2>5. Link warranty</h2>
        <p>
          Where a product includes a link warranty, we will replace any placed link that is removed
          or materially altered within the warranty period, free of charge. The warranty does not
          cover ranking positions or traffic outcomes.
        </p>
      </section>
      <section>
        <h2>6. No ranking guarantees</h2>
        <p>
          SEO outcomes depend on many factors outside our control. While our services are designed
          to improve authority and rankings, we do not guarantee specific positions, traffic
          numbers or revenue results.
        </p>
      </section>
      <section>
        <h2>7. Refusals & cancellations</h2>
        <p>
          We reserve the right to refuse or cancel any order that violates these terms, in which
          case any payment received will be refunded in full.
        </p>
      </section>
      <section>
        <h2>8. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, our total liability for any claim related to a
          service is limited to the amount you paid for that service.
        </p>
      </section>
      <section>
        <h2>9. Changes</h2>
        <p>
          We may update these terms from time to time. Continued use of the service after changes
          take effect constitutes acceptance of the updated terms.
        </p>
      </section>
    </LegalLayout>
  );
}
