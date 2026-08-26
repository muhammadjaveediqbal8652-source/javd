import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/seo";
import { LegalLayout } from "@/components/legal/legal-layout";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When and how refunds are issued for our SEO services.",
  alternates: { canonical: canonicalUrl("/refund-policy") },
};

export default function RefundPolicyPage() {
  return (
    <LegalLayout title="Refund Policy" updated="August 2026">
      <section>
        <h2>1. Before work begins</h2>
        <p>
          If your order is still in the “Paid” stage and our team has not started work, you may
          request a full refund at any time from the contact page. Refunds are returned to your
          original payment method through Paddle.
        </p>
      </section>
      <section>
        <h2>2. Orders in progress</h2>
        <p>
          Once work has started (order status “Processing” or “In Review”), refunds are handled
          case by case. If we cannot complete part of your order, we will refund the undelivered
          portion or offer a replacement of equal value — your choice.
        </p>
      </section>
      <section>
        <h2>3. Completed orders</h2>
        <p>
          Completed and delivered work is not refundable. If a delivered link is removed within
          your product&apos;s warranty period, we will replace it free of charge under the link
          warranty instead.
        </p>
      </section>
      <section>
        <h2>4. Non-refundable situations</h2>
        <ul>
          <li>Change of mind after delivery</li>
          <li>Ranking or traffic expectations not met (results are not guaranteed)</li>
          <li>Incorrect campaign details supplied by the customer that we acted on in good faith</li>
        </ul>
      </section>
      <section>
        <h2>5. Processing time</h2>
        <p>
          Approved refunds are submitted to Paddle immediately and typically appear on your
          statement within 5–10 business days depending on your bank or card issuer.
        </p>
      </section>
      <section>
        <h2>6. How to request a refund</h2>
        <p>
          Contact our support team with your order number. We aim to respond to all refund requests
          within one business day.
        </p>
      </section>
    </LegalLayout>
  );
}
