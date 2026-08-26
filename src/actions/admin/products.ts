"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { productSchema, categorySchema } from "@/lib/validation/product";
import { campaignFieldsSchema } from "@/lib/campaign-fields";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

function parseProductForm(formData: FormData) {
  let campaignFields: unknown = [];
  try {
    campaignFields = JSON.parse(String(formData.get("campaignFields") || "[]"));
  } catch {
    campaignFields = [];
  }

  return productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    shortDescription: formData.get("shortDescription"),
    price: formData.get("price"),
    salePrice: formData.get("salePrice") ?? "",
    currency: formData.get("currency") || "USD",
    categoryId: formData.get("categoryId"),
    featuredImage: formData.get("featuredImage") ?? "",
    galleryImages: String(formData.get("galleryImages") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    deliveryDaysMin: formData.get("deliveryDaysMin"),
    deliveryDaysMax: formData.get("deliveryDaysMax"),
    linkType: formData.get("linkType"),
    domainAuthority: formData.get("domainAuthority") ?? "",
    domainRating: formData.get("domainRating") ?? "",
    organicTraffic: formData.get("organicTraffic") ?? "",
    spamScore: formData.get("spamScore") ?? "",
    dofollow: formData.get("dofollow") === "on",
    warrantyMonths: formData.get("warrantyMonths"),
    backlinksCount: formData.get("backlinksCount") || "0",
    guestPostsCount: formData.get("guestPostsCount") || "0",
    status: formData.get("status"),
    featured: formData.get("featured") === "on",
    seoTitle: formData.get("seoTitle") ?? "",
    seoDescription: formData.get("seoDescription") ?? "",
    whatsIncluded: String(formData.get("whatsIncluded") || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    requirements: formData.get("requirements") ?? "",
    campaignFields,
  });
}

function toFieldErrors(issues: { path: (string | number)[]; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) fieldErrors[String(issue.path[0])] = issue.message;
  return fieldErrors;
}

export async function createProductAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = parseProductForm(formData);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  if (parsed.data.deliveryDaysMin > parsed.data.deliveryDaysMax) {
    return { fieldErrors: { deliveryDaysMax: "Max delivery must be ≥ min delivery." } };
  }

  const existing = await db.product.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return { fieldErrors: { slug: "A product with this slug already exists." } };

  const { campaignFields, ...rest } = parsed.data;
  const product = await db.product.create({
    data: {
      ...rest,
      featuredImage: rest.featuredImage || null,
      seoTitle: rest.seoTitle || null,
      seoDescription: rest.seoDescription || null,
      requirements: rest.requirements || null,
      campaignFields: campaignFields as object[],
    },
  });

  revalidatePath("/admin/products");
  redirect(`/admin/products/${product.id}/edit?created=1`);
}

export async function updateProductAction(
  productId: string,
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = parseProductForm(formData);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  if (parsed.data.deliveryDaysMin > parsed.data.deliveryDaysMax) {
    return { fieldErrors: { deliveryDaysMax: "Max delivery must be ≥ min delivery." } };
  }

  const slugClash = await db.product.findFirst({
    where: { slug: parsed.data.slug, id: { not: productId } },
  });
  if (slugClash) return { fieldErrors: { slug: "A product with this slug already exists." } };

  const { campaignFields, ...rest } = parsed.data;
  await db.product.update({
    where: { id: productId },
    data: {
      ...rest,
      featuredImage: rest.featuredImage || null,
      seoTitle: rest.seoTitle || null,
      seoDescription: rest.seoDescription || null,
      requirements: rest.requirements || null,
      campaignFields: campaignFields as object[],
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/");
  return { success: true };
}

export async function toggleProductStatusAction(productId: string): Promise<void> {
  await requireAdmin();
  const product = await db.product.findUniqueOrThrow({ where: { id: productId } });
  await db.product.update({
    where: { id: productId },
    data: { status: product.status === "ACTIVE" ? "DRAFT" : "ACTIVE" },
  });
  revalidatePath("/admin/products");
}

export async function deleteProductAction(productId: string): Promise<AdminFormState> {
  await requireAdmin();
  const orderCount = await db.orderItem.count({ where: { productId } });
  if (orderCount > 0) {
    // Products with order history are archived rather than hard-deleted,
    // preserving order integrity.
    await db.product.update({ where: { id: productId }, data: { status: "ARCHIVED" } });
  } else {
    await db.review.deleteMany({ where: { productId } });
    await db.product.delete({ where: { id: productId } });
  }
  revalidatePath("/admin/products");
  return { success: true };
}

export async function updateCampaignFieldsAction(
  productId: string,
  fieldsJson: string
): Promise<AdminFormState> {
  await requireAdmin();
  let parsed: unknown;
  try {
    parsed = JSON.parse(fieldsJson);
  } catch {
    return { error: "Invalid field configuration." };
  }
  const validated = campaignFieldsSchema.safeParse(parsed);
  if (!validated.success) return { error: "Invalid field configuration." };

  await db.product.update({
    where: { id: productId },
    data: { campaignFields: validated.data },
  });
  revalidatePath(`/admin/products/${productId}/edit`);
  return { success: true };
}

// --- Categories ---

export async function createCategoryAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sortOrder: formData.get("sortOrder") || "0",
  });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  const existing = await db.category.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return { fieldErrors: { slug: "A category with this slug already exists." } };

  await db.category.create({
    data: { ...parsed.data, description: parsed.data.description || null },
  });
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateCategoryAction(
  categoryId: string,
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sortOrder: formData.get("sortOrder") || "0",
  });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  const slugClash = await db.category.findFirst({
    where: { slug: parsed.data.slug, id: { not: categoryId } },
  });
  if (slugClash) return { fieldErrors: { slug: "A category with this slug already exists." } };

  await db.category.update({
    where: { id: categoryId },
    data: { ...parsed.data, description: parsed.data.description || null },
  });
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategoryAction(categoryId: string): Promise<AdminFormState> {
  await requireAdmin();
  const productCount = await db.product.count({ where: { categoryId } });
  if (productCount > 0) {
    return { error: "Cannot delete a category that still has products." };
  }
  await db.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
  return { success: true };
}
