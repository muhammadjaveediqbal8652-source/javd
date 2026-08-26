import type { Metadata } from "next";
import { getSettings } from "@/lib/services/settings.service";
import {
  isPaddleConfigured,
  getPaddleEnvironment,
} from "@/lib/services/payment/paddle.config";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Settings — Admin", robots: { index: false } };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Site identity, tax, payments and email configuration.
        </p>
      </div>
      <SettingsForm
        settings={settings}
        paddleConfigured={isPaddleConfigured()}
        paddleEnvironment={getPaddleEnvironment()}
        emailConfigured={Boolean(process.env.EMAIL_SERVER)}
      />
    </div>
  );
}
