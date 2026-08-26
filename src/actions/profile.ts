"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { profileSchema, billingSchema } from "@/lib/validation/auth";

export type ProfileFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function updateProfileAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be logged in." };

  const parsed = profileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { fieldErrors: { name: parsed.error.issues[0]?.message ?? "Invalid name" } };
  }

  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  revalidatePath("/dashboard/profile");
  return { success: true };
}

export async function updateBillingAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be logged in." };

  const parsed = billingSchema.safeParse({
    billingCompany: formData.get("billingCompany"),
    billingAddress: formData.get("billingAddress"),
    billingCity: formData.get("billingCity"),
    billingCountry: formData.get("billingCountry"),
    billingPostcode: formData.get("billingPostcode"),
    billingTaxId: formData.get("billingTaxId"),
  });
  if (!parsed.success) return { error: "Please check the billing fields." };

  await db.user.update({
    where: { id: user.id },
    data: {
      billingCompany: parsed.data.billingCompany || null,
      billingAddress: parsed.data.billingAddress || null,
      billingCity: parsed.data.billingCity || null,
      billingCountry: parsed.data.billingCountry || null,
      billingPostcode: parsed.data.billingPostcode || null,
      billingTaxId: parsed.data.billingTaxId || null,
    },
  });
  revalidatePath("/dashboard/billing");
  return { success: true };
}
