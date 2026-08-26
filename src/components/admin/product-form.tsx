"use client";

import { useActionState, useEffect, useState } from "react";
import { createProductAction, updateProductAction, type AdminFormState } from "@/actions/admin/products";
import { slugify } from "@/lib/utils";
import type { CampaignField } from "@/lib/campaign-fields";
import { CampaignFieldsBuilder } from "@/components/admin/campaign-fields-builder";
import { Input, Textarea, Select, Label, FieldError, HelpText } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export type ProductFormDefaults = {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: string;
  salePrice: string;
  currency: string;
  categoryId: string;
  featuredImage: string;
  galleryImages: string;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  linkType: string;
  domainAuthority: string;
  domainRating: string;
  organicTraffic: string;
  spamScore: string;
  dofollow: boolean;
  warrantyMonths: number;
  backlinksCount: number;
  guestPostsCount: number;
  status: string;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  whatsIncluded: string;
  requirements: string;
  campaignFields: CampaignField[];
};

export const EMPTY_PRODUCT: ProductFormDefaults = {
  name: "",
  slug: "",
  description: "",
  shortDescription: "",
  price: "",
  salePrice: "",
  currency: "USD",
  categoryId: "",
  featuredImage: "",
  galleryImages: "",
  deliveryDaysMin: 5,
  deliveryDaysMax: 10,
  linkType: "GUEST_POST",
  domainAuthority: "",
  domainRating: "",
  organicTraffic: "",
  spamScore: "",
  dofollow: true,
  warrantyMonths: 12,
  backlinksCount: 0,
  guestPostsCount: 0,
  status: "ACTIVE",
  featured: false,
  seoTitle: "",
  seoDescription: "",
  whatsIncluded: "",
  requirements: "",
  campaignFields: [],
};

export function ProductForm({
  mode,
  productId,
  defaults,
  categories,
}: {
  mode: "create" | "edit";
  productId?: string;
  defaults: ProductFormDefaults;
  categories: { id: string; name: string }[];
}) {
  const action =
    mode === "create" ? createProductAction : updateProductAction.bind(null, productId as string);
  const [state, formAction, isPending] = useActionState<AdminFormState, FormData>(action, {});
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Product saved.");
    if (state.error) toast("error", state.error);
    if (state.fieldErrors) toast("error", "Please fix the highlighted fields.");
  }, [state, toast]);

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="p-name">Product name *</Label>
            <Input
              id="p-name"
              name="name"
              required
              defaultValue={defaults.name}
              onChange={(e) => {
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
            <FieldError message={state.fieldErrors?.name} />
          </div>
          <div>
            <Label htmlFor="p-slug">Slug *</Label>
            <Input
              id="p-slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value) || e.target.value);
              }}
            />
            <FieldError message={state.fieldErrors?.slug} />
            <HelpText>URL: /category-slug/{slug || "product-slug"}</HelpText>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="p-short">Short description *</Label>
            <Textarea id="p-short" name="shortDescription" required rows={2} defaultValue={defaults.shortDescription} />
            <FieldError message={state.fieldErrors?.shortDescription} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="p-desc">Full description *</Label>
            <Textarea id="p-desc" name="description" required rows={7} defaultValue={defaults.description} />
            <FieldError message={state.fieldErrors?.description} />
          </div>
          <div>
            <Label htmlFor="p-category">Category *</Label>
            <Select id="p-category" name="categoryId" required defaultValue={defaults.categoryId}>
              <option value="">Select a category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <FieldError message={state.fieldErrors?.categoryId} />
          </div>
          <div>
            <Label htmlFor="p-status">Status *</Label>
            <Select id="p-status" name="status" defaultValue={defaults.status}>
              <option value="ACTIVE">Active (visible in store)</option>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="ARCHIVED">Archived</option>
            </Select>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={defaults.featured}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Featured product (shown on homepage)
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="p-price">Price (USD) *</Label>
            <Input id="p-price" name="price" type="number" step="0.01" min="0.01" required defaultValue={defaults.price} />
            <FieldError message={state.fieldErrors?.price} />
          </div>
          <div>
            <Label htmlFor="p-sale">Sale price (optional)</Label>
            <Input id="p-sale" name="salePrice" type="number" step="0.01" min="0" defaultValue={defaults.salePrice} />
            <FieldError message={state.fieldErrors?.salePrice} />
          </div>
          <div>
            <Label htmlFor="p-currency">Currency</Label>
            <Input id="p-currency" name="currency" defaultValue={defaults.currency} maxLength={3} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SEO metrics & delivery</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="p-da">Domain Authority</Label>
            <Input id="p-da" name="domainAuthority" type="number" min="0" max="100" defaultValue={defaults.domainAuthority} />
          </div>
          <div>
            <Label htmlFor="p-dr">Domain Rating</Label>
            <Input id="p-dr" name="domainRating" type="number" min="0" max="100" defaultValue={defaults.domainRating} />
          </div>
          <div>
            <Label htmlFor="p-traffic">Organic traffic /mo</Label>
            <Input id="p-traffic" name="organicTraffic" type="number" min="0" defaultValue={defaults.organicTraffic} />
          </div>
          <div>
            <Label htmlFor="p-spam">Max spam score (%)</Label>
            <Input id="p-spam" name="spamScore" type="number" min="0" max="100" defaultValue={defaults.spamScore} />
          </div>
          <div>
            <Label htmlFor="p-linktype">Link type</Label>
            <Select id="p-linktype" name="linkType" defaultValue={defaults.linkType}>
              <option value="GUEST_POST">Guest Post</option>
              <option value="NICHE_EDIT">Niche Edit</option>
              <option value="LINK_INSERTION">Link Insertion</option>
              <option value="DIRECTORY">Directory</option>
              <option value="EDITORIAL">Editorial</option>
              <option value="MIXED">Mixed</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="p-delmin">Delivery min (days) *</Label>
            <Input id="p-delmin" name="deliveryDaysMin" type="number" min="1" max="365" required defaultValue={defaults.deliveryDaysMin} />
          </div>
          <div>
            <Label htmlFor="p-delmax">Delivery max (days) *</Label>
            <Input id="p-delmax" name="deliveryDaysMax" type="number" min="1" max="365" required defaultValue={defaults.deliveryDaysMax} />
            <FieldError message={state.fieldErrors?.deliveryDaysMax} />
          </div>
          <div>
            <Label htmlFor="p-warranty">Link warranty (months)</Label>
            <Input id="p-warranty" name="warrantyMonths" type="number" min="0" max="120" defaultValue={defaults.warrantyMonths} />
          </div>
          <div>
            <Label htmlFor="p-backlinks">Number of backlinks</Label>
            <Input id="p-backlinks" name="backlinksCount" type="number" min="0" defaultValue={defaults.backlinksCount} />
          </div>
          <div>
            <Label htmlFor="p-guestposts">Number of guest posts</Label>
            <Input id="p-guestposts" name="guestPostsCount" type="number" min="0" defaultValue={defaults.guestPostsCount} />
          </div>
          <label className="flex items-center gap-2.5 self-end pb-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="dofollow"
              defaultChecked={defaults.dofollow}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            DoFollow links
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Content & media</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div>
            <Label htmlFor="p-image">Featured image URL</Label>
            <Input id="p-image" name="featuredImage" type="url" placeholder="https://…" defaultValue={defaults.featuredImage} />
          </div>
          <div>
            <Label htmlFor="p-gallery">Gallery image URLs (one per line)</Label>
            <Textarea id="p-gallery" name="galleryImages" rows={3} defaultValue={defaults.galleryImages} />
          </div>
          <div>
            <Label htmlFor="p-included">What&apos;s included (one item per line)</Label>
            <Textarea
              id="p-included"
              name="whatsIncluded"
              rows={5}
              placeholder={"1 Guest Post\nDoFollow backlink\nReal website\nPermanent placement"}
              defaultValue={defaults.whatsIncluded}
            />
          </div>
          <div>
            <Label htmlFor="p-requirements">Requirements (shown to customers)</Label>
            <Textarea id="p-requirements" name="requirements" rows={3} defaultValue={defaults.requirements} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Campaign fields (checkout form)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-slate-500">
            Choose which SEO campaign details customers must submit for this product at checkout.
          </p>
          <CampaignFieldsBuilder initial={defaults.campaignFields} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SEO metadata</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div>
            <Label htmlFor="p-seotitle">SEO title</Label>
            <Input id="p-seotitle" name="seoTitle" defaultValue={defaults.seoTitle} maxLength={200} />
          </div>
          <div>
            <Label htmlFor="p-seodesc">SEO description</Label>
            <Textarea id="p-seodesc" name="seoDescription" rows={2} defaultValue={defaults.seoDescription} maxLength={500} />
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-4 flex justify-end rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending && <Spinner className="h-4 w-4" />}
          {mode === "create" ? "Create product" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
