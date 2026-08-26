"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINK_TYPES = [
  { value: "", label: "Any link type" },
  { value: "GUEST_POST", label: "Guest Post" },
  { value: "NICHE_EDIT", label: "Niche Edit" },
  { value: "LINK_INSERTION", label: "Link Insertion" },
  { value: "EDITORIAL", label: "Editorial" },
  { value: "MIXED", label: "Mixed" },
];

export function ProductFilters({ showCategory, categories }: {
  showCategory?: boolean;
  categories?: { slug: string; name: string }[];
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const sort = searchParams.get("sort");
    if (sort) params.set("sort", sort);
    for (const [key, value] of formData.entries()) {
      const str = String(value).trim();
      if (str) params.set(key, str);
    }
    router.push(`${pathname}?${params.toString()}`);
    setMobileOpen(false);
  }

  function handleReset() {
    router.push(pathname);
    setMobileOpen(false);
  }

  const get = (key: string) => searchParams.get(key) ?? "";

  return (
    <div>
      <button
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 lg:hidden"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
      >
        <SlidersHorizontal className="h-4 w-4" /> Filters
      </button>

      <form
        onSubmit={handleSubmit}
        className={cn(
          "space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
          mobileOpen ? "block" : "hidden lg:block"
        )}
      >
        <div>
          <Label htmlFor="filter-q">Search</Label>
          <Input id="filter-q" name="q" defaultValue={get("q")} placeholder="Search services…" />
        </div>

        {showCategory && categories && (
          <div>
            <Label htmlFor="filter-category">Category</Label>
            <Select id="filter-category" name="category" defaultValue={get("category")}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <Label>Price range ($)</Label>
          <div className="flex items-center gap-2">
            <Input name="minPrice" type="number" min={0} placeholder="Min" defaultValue={get("minPrice")} aria-label="Minimum price" />
            <span className="text-slate-400">–</span>
            <Input name="maxPrice" type="number" min={0} placeholder="Max" defaultValue={get("maxPrice")} aria-label="Maximum price" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="filter-minDa">Min DA</Label>
            <Input id="filter-minDa" name="minDa" type="number" min={0} max={100} placeholder="e.g. 30" defaultValue={get("minDa")} />
          </div>
          <div>
            <Label htmlFor="filter-minDr">Min DR</Label>
            <Input id="filter-minDr" name="minDr" type="number" min={0} max={100} placeholder="e.g. 40" defaultValue={get("minDr")} />
          </div>
        </div>

        <div>
          <Label htmlFor="filter-minTraffic">Min organic traffic</Label>
          <Input id="filter-minTraffic" name="minTraffic" type="number" min={0} placeholder="e.g. 5000" defaultValue={get("minTraffic")} />
        </div>

        <div>
          <Label htmlFor="filter-linkType">Link type</Label>
          <Select id="filter-linkType" name="linkType" defaultValue={get("linkType")}>
            {LINK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="filter-delivery">Max delivery time</Label>
          <Select id="filter-delivery" name="maxDelivery" defaultValue={get("maxDelivery")}>
            <option value="">Any delivery time</option>
            <option value="5">Up to 5 days</option>
            <option value="7">Up to 7 days</option>
            <option value="10">Up to 10 days</option>
            <option value="14">Up to 14 days</option>
            <option value="30">Up to 30 days</option>
          </Select>
        </div>

        <div>
          <Label htmlFor="filter-dofollow">Link attribute</Label>
          <Select id="filter-dofollow" name="dofollow" defaultValue={get("dofollow")}>
            <option value="">Dofollow & Nofollow</option>
            <option value="true">Dofollow only</option>
            <option value="false">Nofollow only</option>
          </Select>
        </div>

        <div className="flex gap-2 pt-1">
          <Button type="submit" className="flex-1">
            Apply Filters
          </Button>
          <Button type="button" variant="outline" onClick={handleReset}>
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
}

export function SortSelect() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Select
      aria-label="Sort products"
      className="w-auto"
      value={searchParams.get("sort") ?? "popular"}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", e.target.value);
        params.delete("page");
        router.push(`${pathname}?${params.toString()}`);
      }}
    >
      <option value="popular">Most popular</option>
      <option value="best_selling">Best selling</option>
      <option value="newest">Newest</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
    </Select>
  );
}
