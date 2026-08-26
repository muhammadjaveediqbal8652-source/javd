/**
 * Default email templates. Seeded into the database and editable by
 * admins via /admin/email-templates. Placeholders use {{variable}} syntax.
 */

export type EmailTemplateDefault = {
  key: string;
  name: string;
  subject: string;
  body: string;
};

export const EMAIL_TEMPLATE_DEFAULTS: EmailTemplateDefault[] = [
  {
    key: "account_registration",
    name: "Account Registration",
    subject: "Welcome to {{site_name}}!",
    body: `Hi {{name}},

Welcome to {{site_name}}! Your account has been created successfully.

You can now browse our SEO services, place orders and track everything from your dashboard:
{{dashboard_url}}

If you have any questions, just reply to this email.

— The {{site_name}} Team`,
  },
  {
    key: "order_placed",
    name: "Order Placed",
    subject: "Order {{order_number}} received",
    body: `Hi {{name}},

Thank you for your order! We've received order {{order_number}} totaling {{total}}.

As soon as your payment is confirmed we'll start working on your campaign.

Track your order here: {{order_url}}

— The {{site_name}} Team`,
  },
  {
    key: "payment_successful",
    name: "Payment Successful",
    subject: "Payment confirmed for order {{order_number}}",
    body: `Hi {{name}},

Your payment of {{total}} for order {{order_number}} has been confirmed. 🎉

Our team is now reviewing your campaign details and will begin work shortly.

Track your order here: {{order_url}}

— The {{site_name}} Team`,
  },
  {
    key: "order_processing",
    name: "Order Processing",
    subject: "Order {{order_number}} is now in progress",
    body: `Hi {{name}},

Good news — our link building team has started working on order {{order_number}}.

You'll receive another update as soon as your order is completed.

Track your order here: {{order_url}}

— The {{site_name}} Team`,
  },
  {
    key: "order_completed",
    name: "Order Completed",
    subject: "Order {{order_number}} is complete ✅",
    body: `Hi {{name}},

Your order {{order_number}} has been completed!

{{delivery_info}}

You can view the full delivery report in your dashboard: {{order_url}}

We'd love to hear your feedback — leave a review from your order page.

— The {{site_name}} Team`,
  },
  {
    key: "order_cancelled",
    name: "Order Cancelled",
    subject: "Order {{order_number}} has been cancelled",
    body: `Hi {{name}},

Your order {{order_number}} has been cancelled.

If you believe this was a mistake or have questions, please contact us at {{contact_email}}.

— The {{site_name}} Team`,
  },
  {
    key: "refund_processed",
    name: "Refund Processed",
    subject: "Refund processed for order {{order_number}}",
    body: `Hi {{name}},

A refund of {{total}} for order {{order_number}} has been processed. Depending on your payment provider it may take 5–10 business days to appear on your statement.

— The {{site_name}} Team`,
  },
  {
    key: "password_reset",
    name: "Password Reset",
    subject: "Reset your {{site_name}} password",
    body: `Hi {{name}},

We received a request to reset your password. Click the link below to choose a new one (valid for 1 hour):

{{reset_url}}

If you didn't request this, you can safely ignore this email.

— The {{site_name}} Team`,
  },
];

export function renderTemplate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => variables[key] ?? "");
}
