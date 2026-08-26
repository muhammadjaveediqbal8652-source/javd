import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getCartSummary } from "@/lib/cart";
import { getSettings } from "@/lib/services/settings.service";
import { parseCampaignFields } from "@/lib/campaign-fields";
import { CheckoutForm, type CheckoutItem } from "@/components/checkout/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cart = await getCartSummary();
  if (cart.items.length === 0) redirect("/cart");

  const settings = await getSettings();
  const taxRatePercent =
    settings.tax_enabled === "true" ? Number(settings.tax_rate_percent) || 0 : 0;

  const items: CheckoutItem[] = cart.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
    currency: item.currency,
    campaignFields: parseCampaignFields(item.campaignFields),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Checkout</h1>
      <p className="mt-2 text-sm text-slate-500">
        Complete your billing and campaign details, then pay securely through Paddle.
      </p>
      <div className="mt-8">
        <CheckoutForm
          items={items}
          subtotal={cart.subtotal}
          taxRatePercent={taxRatePercent}
          taxLabel={settings.tax_label || "Tax"}
          defaults={{
            billingName: user.name,
            billingEmail: user.email,
            billingCompany: user.billingCompany ?? "",
            billingAddress: user.billingAddress ?? "",
            billingCity: user.billingCity ?? "",
            billingCountry: user.billingCountry ?? "",
            billingPostcode: user.billingPostcode ?? "",
            billingTaxId: user.billingTaxId ?? "",
          }}
        />
      </div>
    </div>
  );
}
