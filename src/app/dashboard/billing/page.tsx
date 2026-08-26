import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BillingForm } from "@/components/dashboard/profile-forms";

export const metadata: Metadata = { title: "Billing Information", robots: { index: false } };

export default async function BillingPage() {
  const user = await requireUser("/dashboard/billing");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Billing Information</h1>
        <p className="mt-1 text-sm text-slate-500">
          Saved billing details are pre-filled at checkout.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Billing details</CardTitle>
        </CardHeader>
        <CardContent>
          <BillingForm
            defaults={{
              billingCompany: user.billingCompany ?? "",
              billingAddress: user.billingAddress ?? "",
              billingCity: user.billingCity ?? "",
              billingCountry: user.billingCountry ?? "",
              billingPostcode: user.billingPostcode ?? "",
              billingTaxId: user.billingTaxId ?? "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
