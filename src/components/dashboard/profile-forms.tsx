"use client";

import { useActionState, useEffect } from "react";
import {
  updateProfileAction,
  updateBillingAction,
  type ProfileFormState,
} from "@/actions/profile";
import { changePasswordAction, type AuthFormState } from "@/actions/auth";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, formAction, isPending] = useActionState<ProfileFormState, FormData>(
    updateProfileAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Profile updated.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <Label htmlFor="profile-name">Full name</Label>
        <Input id="profile-name" name="name" defaultValue={name} required />
        <FieldError message={state.fieldErrors?.name} />
      </div>
      <div>
        <Label htmlFor="profile-email">Email address</Label>
        <Input id="profile-email" value={email} disabled />
        <p className="mt-1.5 text-xs text-slate-500">
          Contact support to change your account email.
        </p>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Save changes
      </Button>
    </form>
  );
}

export function BillingForm({
  defaults,
}: {
  defaults: {
    billingCompany: string;
    billingAddress: string;
    billingCity: string;
    billingCountry: string;
    billingPostcode: string;
    billingTaxId: string;
  };
}) {
  const [state, formAction, isPending] = useActionState<ProfileFormState, FormData>(
    updateBillingAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Billing information saved.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form action={formAction} className="grid gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor="billing-company">Company</Label>
        <Input id="billing-company" name="billingCompany" defaultValue={defaults.billingCompany} />
      </div>
      <div>
        <Label htmlFor="billing-taxid">Tax / VAT ID</Label>
        <Input id="billing-taxid" name="billingTaxId" defaultValue={defaults.billingTaxId} />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="billing-address">Address</Label>
        <Input id="billing-address" name="billingAddress" defaultValue={defaults.billingAddress} />
      </div>
      <div>
        <Label htmlFor="billing-city">City</Label>
        <Input id="billing-city" name="billingCity" defaultValue={defaults.billingCity} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="billing-country">Country</Label>
          <Input id="billing-country" name="billingCountry" defaultValue={defaults.billingCountry} />
        </div>
        <div>
          <Label htmlFor="billing-postcode">Postcode</Label>
          <Input id="billing-postcode" name="billingPostcode" defaultValue={defaults.billingPostcode} />
        </div>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner className="h-4 w-4" />} Save billing information
        </Button>
      </div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(
    changePasswordAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Password changed successfully.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form action={formAction} className="max-w-md space-y-5">
      <div>
        <Label htmlFor="current-password">Current password</Label>
        <Input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required />
        <FieldError message={state.fieldErrors?.currentPassword} />
      </div>
      <div>
        <Label htmlFor="new-password">New password</Label>
        <Input id="new-password" name="newPassword" type="password" autoComplete="new-password" required />
        <FieldError message={state.fieldErrors?.newPassword} />
      </div>
      <div>
        <Label htmlFor="confirm-password">Confirm new password</Label>
        <Input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required />
        <FieldError message={state.fieldErrors?.confirmPassword} />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Change password
      </Button>
    </form>
  );
}
