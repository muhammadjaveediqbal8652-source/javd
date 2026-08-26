import type { Metadata } from "next";
import { db } from "@/lib/db";
import { EMAIL_TEMPLATE_DEFAULTS } from "@/lib/services/email/templates";
import { EmailTemplateEditor } from "@/components/admin/email-template-editor";

export const metadata: Metadata = { title: "Email Templates — Admin", robots: { index: false } };

export default async function AdminEmailTemplatesPage() {
  // Ensure all default templates exist (idempotent).
  const existing = await db.emailTemplate.findMany();
  const existingKeys = new Set(existing.map((t) => t.key));
  const missing = EMAIL_TEMPLATE_DEFAULTS.filter((t) => !existingKeys.has(t.key));
  if (missing.length > 0) {
    await db.emailTemplate.createMany({
      data: missing.map((t) => ({ key: t.key, name: t.name, subject: t.subject, body: t.body })),
    });
  }

  const templates = await db.emailTemplate.findMany({ orderBy: { key: "asc" } });
  const order = EMAIL_TEMPLATE_DEFAULTS.map((t) => t.key);
  templates.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Email Templates</h1>
        <p className="mt-1 text-sm text-slate-500">
          Customize the notification emails sent to customers at each stage of their order.
        </p>
      </div>
      <div className="space-y-3">
        {templates.map((template) => (
          <EmailTemplateEditor key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
