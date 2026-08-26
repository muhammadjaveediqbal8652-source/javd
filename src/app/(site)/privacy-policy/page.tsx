import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/seo";
import { LegalLayout } from "@/components/legal/legal-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, use and protect your personal information.",
  alternates: { canonical: canonicalUrl("/privacy-policy") },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="August 2026">
      <section>
        <h2>1. Information we collect</h2>
        <p>
          We collect information you provide directly: your name, email address, billing details,
          and campaign information (such as target URLs, keywords and anchor texts) submitted with
          your orders. We also collect standard technical data such as IP address and browser type
          for security and analytics purposes.
        </p>
      </section>
      <section>
        <h2>2. How we use your information</h2>
        <ul>
          <li>To create and manage your account and orders</li>
          <li>To deliver the SEO services you purchase</li>
          <li>To process payments through our payment provider, Paddle</li>
          <li>To send transactional emails about your orders</li>
          <li>To provide customer support and improve our services</li>
        </ul>
      </section>
      <section>
        <h2>3. Payments</h2>
        <p>
          All payments are processed by Paddle, acting as our merchant of record. We never store
          your full card details on our servers. Paddle&apos;s handling of your payment data is
          governed by their own privacy policy.
        </p>
      </section>
      <section>
        <h2>4. Data sharing</h2>
        <p>
          We do not sell your personal information. We share data only with service providers
          strictly necessary to operate our platform (payment processing, email delivery, hosting),
          all bound by confidentiality obligations.
        </p>
      </section>
      <section>
        <h2>5. Data retention & security</h2>
        <p>
          Account and order data is retained for as long as your account is active and as required
          for legal and accounting purposes. Passwords are stored using industry-standard one-way
          hashing, and all traffic is encrypted in transit.
        </p>
      </section>
      <section>
        <h2>6. Your rights</h2>
        <p>
          You may request access to, correction of, or deletion of your personal data at any time
          by contacting our support team. You can update your profile and billing information
          directly from your dashboard.
        </p>
      </section>
      <section>
        <h2>7. Cookies</h2>
        <p>
          We use strictly necessary cookies for authentication and your shopping cart. We do not
          use third-party advertising cookies.
        </p>
      </section>
      <section>
        <h2>8. Contact</h2>
        <p>
          For any privacy-related questions, contact us through the contact page or the support
          email listed in the site footer.
        </p>
      </section>
    </LegalLayout>
  );
}
