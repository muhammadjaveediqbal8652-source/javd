"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BadgePercent, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { placeOrderAction, applyCouponAction, type CouponState } from "@/actions/checkout";
import { openPaddleCheckout } from "@/components/checkout/paddle-loader";
import { CampaignFileUpload } from "@/components/checkout/campaign-file-upload";
import { formatMoneyExact } from "@/lib/money";
import type { CampaignField } from "@/lib/campaign-fields";
import { Input, Textarea, Label, FieldError, HelpText } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export type CheckoutItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  currency: string;
  campaignFields: CampaignField[];
};

export type CheckoutDefaults = {
  billingName: string;
  billingEmail: string;
  billingCompany: string;
  billingAddress: string;
  billingCity: string;
  billingCountry: string;
  billingPostcode: string;
  billingTaxId: string;
};

export function CheckoutForm({
  items,
  subtotal,
  taxRatePercent,
  taxLabel,
  defaults,
}: {
  items: CheckoutItem[];
  subtotal: number;
  taxRatePercent: number;
  taxLabel: string;
  defaults: CheckoutDefaults;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isCouponPending, startCouponTransition] = useTransition();
  const [coupon, setCoupon] = useState<CouponState>({});
  const [couponInput, setCouponInput] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [paymentPhase, setPaymentPhase] = useState<"idle" | "opening" | "processing">("idle");

  const discount = coupon.discount ?? 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round((taxable * taxRatePercent) / 100);
  const total = taxable + tax;

  function applyCoupon() {
    const formData = new FormData();
    formData.set("code", couponInput);
    startCouponTransition(async () => {
      const result = await applyCouponAction({}, formData);
      setCoupon(result);
      if (result.error) toast("error", result.error);
      else if (result.code) toast("success", `Coupon ${result.code} applied!`);
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (coupon.code) formData.set("couponCode", coupon.code);

    setFieldErrors({});
    startTransition(async () => {
      const result = await placeOrderAction(formData);

      if (!result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
          toast("error", "Please fix the highlighted fields.");
          // Scroll to the first error field.
          const firstKey = Object.keys(result.fieldErrors)[0];
          document.getElementsByName(firstKey)[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          toast("error", result.error ?? "Something went wrong. Please try again.");
        }
        return;
      }

      const successUrl = `/checkout/success?order=${result.orderId}`;

      if (result.payment.mode === "paddle") {
        setPaymentPhase("opening");
        try {
          await openPaddleCheckout({
            transactionId: result.payment.transactionId,
            clientToken: result.payment.clientToken,
            environment: result.payment.environment,
            customerEmail: result.payment.customerEmail,
            onCompleted: () => {
              setPaymentPhase("processing");
              router.push(successUrl);
            },
            onClosed: () => {
              // Checkout closed without completing — order remains payment-pending.
              router.push(successUrl);
            },
          });
        } catch {
          toast("error", "Could not open the payment window. Your order was saved — you can retry from your dashboard.");
          router.push(successUrl);
        }
      } else {
        // Paddle isn't configured in this environment; the order remains
        // payment-pending until confirmed via webhook. Never fake success.
        router.push(successUrl);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        {/* Billing */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold text-slate-900">Billing information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="billingName">Full name *</Label>
              <Input id="billingName" name="billingName" required defaultValue={defaults.billingName} autoComplete="name" />
              <FieldError message={fieldErrors.billingName} />
            </div>
            <div>
              <Label htmlFor="billingEmail">Email *</Label>
              <Input id="billingEmail" name="billingEmail" type="email" required defaultValue={defaults.billingEmail} autoComplete="email" />
              <FieldError message={fieldErrors.billingEmail} />
            </div>
            <div>
              <Label htmlFor="billingCompany">Company</Label>
              <Input id="billingCompany" name="billingCompany" defaultValue={defaults.billingCompany} autoComplete="organization" />
            </div>
            <div>
              <Label htmlFor="billingTaxId">Tax / VAT ID</Label>
              <Input id="billingTaxId" name="billingTaxId" defaultValue={defaults.billingTaxId} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="billingAddress">Address</Label>
              <Input id="billingAddress" name="billingAddress" defaultValue={defaults.billingAddress} autoComplete="street-address" />
            </div>
            <div>
              <Label htmlFor="billingCity">City</Label>
              <Input id="billingCity" name="billingCity" defaultValue={defaults.billingCity} autoComplete="address-level2" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="billingCountry">Country</Label>
                <Input id="billingCountry" name="billingCountry" defaultValue={defaults.billingCountry} autoComplete="country-name" />
              </div>
              <div>
                <Label htmlFor="billingPostcode">Postcode</Label>
                <Input id="billingPostcode" name="billingPostcode" defaultValue={defaults.billingPostcode} autoComplete="postal-code" />
              </div>
            </div>
          </div>
        </section>

        {/* Campaign details per product */}
        {items.map(
          (item) =>
            item.campaignFields.length > 0 && (
              <section key={item.productId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                <h2 className="text-lg font-semibold text-slate-900">
                  Campaign details — {item.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  This information helps our team execute your campaign correctly.
                </p>
                <div className="mt-5 space-y-4">
                  {item.campaignFields.map((field) => {
                    const inputName = `campaign_${item.productId}_${field.key}`;
                    return (
                      <div key={field.key}>
                        <Label htmlFor={inputName}>
                          {field.label} {field.required && "*"}
                        </Label>
                        {field.type === "textarea" ? (
                          <Textarea id={inputName} name={inputName} placeholder={field.placeholder} rows={3} />
                        ) : field.type === "file" ? (
                          <CampaignFileUpload inputName={inputName} />
                        ) : (
                          <Input
                            id={inputName}
                            name={inputName}
                            type={field.type === "url" ? "url" : "text"}
                            placeholder={field.placeholder}
                          />
                        )}
                        {field.helpText && <HelpText>{field.helpText}</HelpText>}
                        <FieldError message={fieldErrors[inputName]} />
                      </div>
                    );
                  })}
                </div>
              </section>
            )
        )}
      </div>

      {/* Summary */}
      <aside className="h-fit space-y-5 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Order summary</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="text-slate-600">
                  {item.name} <span className="text-slate-400">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-semibold text-slate-900">
                  {formatMoneyExact(item.lineTotal, item.currency)}
                </span>
              </li>
            ))}
          </ul>

          {/* Coupon */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            {coupon.code ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-sm">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                  <BadgePercent className="h-4 w-4" /> {coupon.code}
                </span>
                <button
                  type="button"
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-800"
                  onClick={() => {
                    setCoupon({});
                    setCouponInput("");
                  }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="uppercase"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={applyCoupon}
                  disabled={isCouponPending || !couponInput.trim()}
                >
                  {isCouponPending ? <Spinner className="h-4 w-4" /> : "Apply"}
                </Button>
              </div>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatMoneyExact(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>Discount</dt>
                <dd className="font-semibold">−{formatMoneyExact(discount)}</dd>
              </div>
            )}
            {taxRatePercent > 0 && (
              <div className="flex justify-between">
                <dt className="text-slate-500">
                  {taxLabel} ({taxRatePercent}%)
                </dt>
                <dd className="font-semibold text-slate-900">{formatMoneyExact(tax)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
              <dt className="font-bold text-slate-900">Total</dt>
              <dd className="font-bold text-slate-900">{formatMoneyExact(total)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              name="acceptTerms"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-brand-600 hover:underline">
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-600 hover:underline">
                Refund Policy
              </Link>
              .
            </span>
          </label>
          <FieldError message={fieldErrors.acceptTerms} />

          <Button type="submit" size="lg" className="mt-5 w-full" disabled={isPending || paymentPhase !== "idle"}>
            {isPending || paymentPhase !== "idle" ? (
              <>
                <Spinner className="h-4 w-4" />
                {paymentPhase === "opening"
                  ? "Opening secure checkout…"
                  : paymentPhase === "processing"
                    ? "Confirming payment…"
                    : "Placing order…"}
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" /> Pay {formatMoneyExact(total)}
              </>
            )}
          </Button>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" /> 256-bit SSL
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> Powered by Paddle
            </span>
          </div>
        </div>
      </aside>
    </form>
  );
}
