"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { reviewSchema } from "@/lib/validation/checkout";

export type ReviewFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function submitReviewAction(
  _prev: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be logged in to leave a review." };

  const parsed = reviewSchema.safeParse({
    orderId: formData.get("orderId"),
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    title: formData.get("title"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { fieldErrors };
  }

  // Only customers with a COMPLETED order containing this product may review it.
  const order = await db.order.findFirst({
    where: {
      id: parsed.data.orderId,
      userId: user.id,
      status: "COMPLETED",
      items: { some: { productId: parsed.data.productId } },
    },
  });
  if (!order) {
    return { error: "You can only review products from your completed orders." };
  }

  const existing = await db.review.findUnique({
    where: {
      userId_productId_orderId: {
        userId: user.id,
        productId: parsed.data.productId,
        orderId: parsed.data.orderId,
      },
    },
  });
  if (existing) return { error: "You have already reviewed this product for this order." };

  await db.review.create({
    data: {
      userId: user.id,
      productId: parsed.data.productId,
      orderId: parsed.data.orderId,
      rating: parsed.data.rating,
      title: parsed.data.title,
      content: parsed.data.content,
      status: "PENDING",
    },
  });

  revalidatePath(`/dashboard/orders/${parsed.data.orderId}`);
  return { success: true };
}
