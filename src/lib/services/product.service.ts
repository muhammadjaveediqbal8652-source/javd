import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type ProductSort = "price_asc" | "price_desc" | "popular" | "newest" | "best_selling";

export type ProductFilters = {
  q?: string;
  categorySlug?: string;
  minPrice?: number; // cents
  maxPrice?: number; // cents
  minDa?: number;
  minDr?: number;
  minTraffic?: number;
  linkType?: string;
  maxDeliveryDays?: number;
  dofollow?: boolean;
  sort?: ProductSort;
  page?: number;
  perPage?: number;
};

const SORT_MAP: Record<ProductSort, Prisma.ProductOrderByWithRelationInput[]> = {
  price_asc: [{ price: "asc" }],
  price_desc: [{ price: "desc" }],
  popular: [{ featured: "desc" }, { salesCount: "desc" }],
  newest: [{ createdAt: "desc" }],
  best_selling: [{ salesCount: "desc" }],
};

export async function searchProducts(filters: ProductFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const perPage = Math.min(48, Math.max(1, filters.perPage ?? 12));

  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { shortDescription: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.categorySlug) where.category = { slug: filters.categorySlug };
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};
    if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
    if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
  }
  if (filters.minDa !== undefined) where.domainAuthority = { gte: filters.minDa };
  if (filters.minDr !== undefined) where.domainRating = { gte: filters.minDr };
  if (filters.minTraffic !== undefined) where.organicTraffic = { gte: filters.minTraffic };
  if (filters.linkType) where.linkType = filters.linkType as Prisma.EnumLinkTypeFilter["equals"];
  if (filters.maxDeliveryDays !== undefined) where.deliveryDaysMax = { lte: filters.maxDeliveryDays };
  if (filters.dofollow !== undefined) where.dofollow = filters.dofollow;

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        reviews: { where: { status: "APPROVED" }, select: { rating: true } },
      },
      orderBy: SORT_MAP[filters.sort ?? "popular"],
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.product.count({ where }),
  ]);

  return { products, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
}

export async function getFeaturedProducts(limit = 6) {
  return db.product.findMany({
    where: { status: "ACTIVE", featured: true },
    include: {
      category: { select: { name: true, slug: true } },
      reviews: { where: { status: "APPROVED" }, select: { rating: true } },
    },
    orderBy: { salesCount: "desc" },
    take: limit,
  });
}

export async function getProductsByCategory(categorySlug: string, limit = 3) {
  return db.product.findMany({
    where: { status: "ACTIVE", category: { slug: categorySlug } },
    include: {
      category: { select: { name: true, slug: true } },
      reviews: { where: { status: "APPROVED" }, select: { rating: true } },
    },
    orderBy: [{ featured: "desc" }, { salesCount: "desc" }],
    take: limit,
  });
}

export function averageRating(reviews: { rating: number }[]): number | null {
  if (reviews.length === 0) return null;
  return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
}
