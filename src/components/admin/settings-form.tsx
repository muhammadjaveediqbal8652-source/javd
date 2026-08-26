"use client";

import { useActionState, useEffect } from "react";
import { updateSettingsAction } from "@/actions/admin/misc";
import type { AdminFormState } from "@/actions/admin/products";
import { Input, Label, FieldError, HelpText, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export function SettingsForm({
  settings,
  paddleConfigured,
  paddleEnvironment,
  emailConfigured,
}: {
  settings: Record<string, string>;
  paddleConfigured: boolean;
  paddleEnvironment: string;
  emailConfigured: boolean;
}) {
  const [state, formAction, isPending] = useActionState<AdminFormState, FormData>(
    updateSettingsAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Settings saved.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="s-name">Website name</Label>
            <Input id="s-name" name="site_name" defaultValue={settings.site_name} />
          </div>
          <div>
            <Label htmlFor="s-tagline">Tagline</Label>
            <Input id="s-tagline" name="site_tagline" defaultValue={settings.site_tagline} />
          </div>
          <div>
            <Label htmlFor="s-logo">Logo URL</Label>
            <Input id="s-logo" name="logo_url" defaultValue={settings.logo_url} placeholder="https://…" />
          </div>
          <div>
            <Label htmlFor="s-favicon">Favicon URL</Label>
            <Input id="s-favicon" name="favicon_url" defaultValue={settings.favicon_url} placeholder="https://…" />
          </div>
          <div>
            <Label htmlFor="s-email">Contact email</Label>
            <Input id="s-email" name="contact_email" type="email" defaultValue={settings.contact_email} />
            <FieldError message={state.fieldErrors?.contact_email} />
          </div>
          <div>
            <Label htmlFor="s-currency">Currency</Label>
            <Input id="s-currency" name="currency" maxLength={3} defaultValue={settings.currency} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tax</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="flex items-center gap-2.5 self-end pb-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="tax_enabled"
              defaultChecked={settings.tax_enabled === "true"}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Charge tax at checkout
          </label>
          <div>
            <Label htmlFor="s-taxrate">Tax rate (%)</Label>
            <Input id="s-taxrate" name="tax_rate_percent" type="number" step="0.01" min="0" max="100" defaultValue={settings.tax_rate_percent} />
            <FieldError message={state.fieldErrors?.tax_rate_percent} />
          </div>
          <div>
            <Label htmlFor="s-taxlabel">Tax label</Label>
            <Input id="s-taxlabel" name="tax_label" defaultValue={settings.tax_label} placeholder="VAT" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Paddle payments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div
            className={`rounded-xl border p-4 ${
              paddleConfigured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {paddleConfigured ? (
              <>Paddle is configured and running in the <strong>{paddleEnvironment}</strong> environment.</>
            ) : (
              <>Paddle is not configured yet.</>
            )}
          </div>
          <p className="text-slate-500">
            For security, Paddle credentials are managed exclusively through environment variables
            — they are never stored in the database or exposed to the browser:
          </p>
          <ul className="list-disc space-y-1 pl-5 font-mono text-xs text-slate-600">
            <li>PADDLE_API_KEY — server-side API key</li>
            <li>PADDLE_CLIENT_TOKEN — client checkout token</li>
            <li>PADDLE_WEBHOOK_SECRET — webhook signature secret</li>
            <li>PADDLE_ENVIRONMENT — “sandbox” or “production”</li>
          </ul>
          <p className="text-slate-500">
            Webhook destination URL: <code className="rounded bg-slate-100 px-1.5 py-0.5">{"{APP_URL}"}/api/webhooks/paddle</code>{" "}
            — subscribe to transaction.completed, transaction.payment_failed, transaction.canceled
            and adjustment.created.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div
            className={`rounded-xl border p-4 ${
              emailConfigured
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {emailConfigured
              ? "SMTP is configured — notification emails are being sent."
              : "SMTP is not configured — emails are logged to the server console instead of being sent."}
          </div>
          <p className="text-slate-500">
            Configure via environment variables: <code className="rounded bg-slate-100 px-1.5 py-0.5">EMAIL_SERVER</code>{" "}
            (SMTP connection string) and <code className="rounded bg-slate-100 px-1.5 py-0.5">EMAIL_FROM</code>.
            Message content is editable under Email Templates.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social & footer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="s-twitter">Twitter / X URL</Label>
            <Input id="s-twitter" name="social_twitter" defaultValue={settings.social_twitter} />
          </div>
          <div>
            <Label htmlFor="s-facebook">Facebook URL</Label>
            <Input id="s-facebook" name="social_facebook" defaultValue={settings.social_facebook} />
          </div>
          <div>
            <Label htmlFor="s-linkedin">LinkedIn URL</Label>
            <Input id="s-linkedin" name="social_linkedin" defaultValue={settings.social_linkedin} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="s-footer">Footer text</Label>
            <Textarea id="s-footer" name="footer_text" rows={2} defaultValue={settings.footer_text} />
            <HelpText>Shown in the site footer under the logo.</HelpText>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending && <Spinner className="h-4 w-4" />} Save settings
        </Button>
      </div>
    </form>
  );
}
