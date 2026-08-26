"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  type AdminFormState,
} from "@/actions/admin/products";
import { slugify } from "@/lib/utils";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  productCount: number;
};

function CategoryFormFields({
  state,
  defaults,
}: {
  state: AdminFormState;
  defaults?: CategoryRow;
}) {
  const [slug, setSlug] = useState(defaults?.slug ?? "");
  const [touched, setTouched] = useState(Boolean(defaults));

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label>Name *</Label>
        <Input
          name="name"
          required
          defaultValue={defaults?.name}
          onChange={(e) => {
            if (!touched) setSlug(slugify(e.target.value));
          }}
        />
        <FieldError message={state.fieldErrors?.name} />
      </div>
      <div>
        <Label>Slug *</Label>
        <Input
          name="slug"
          required
          value={slug}
          onChange={(e) => {
            setTouched(true);
            setSlug(slugify(e.target.value) || e.target.value);
          }}
        />
        <FieldError message={state.fieldErrors?.slug} />
      </div>
      <div className="sm:col-span-2">
        <Label>Description</Label>
        <Textarea name="description" rows={2} defaultValue={defaults?.description ?? ""} />
      </div>
      <div>
        <Label>Sort order</Label>
        <Input name="sortOrder" type="number" min={0} defaultValue={defaults?.sortOrder ?? 0} />
      </div>
    </div>
  );
}

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const [createState, createAction, isCreating] = useActionState<AdminFormState, FormData>(
    createCategoryAction,
    {}
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (createState.success) {
      toast("success", "Category created.");
      formRef.current?.reset();
    }
    if (createState.error) toast("error", createState.error);
  }, [createState, toast]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Add a category</h2>
        <form ref={formRef} action={createAction} className="space-y-4">
          <CategoryFormFields state={createState} />
          <Button type="submit" disabled={isCreating}>
            {isCreating ? <Spinner className="h-4 w-4" /> : <Plus className="h-4 w-4" />} Create category
          </Button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ul className="divide-y divide-slate-100">
          {categories.map((category) =>
            editingId === category.id ? (
              <li key={category.id} className="bg-slate-50/60 p-6">
                <EditCategoryForm category={category} onDone={() => setEditingId(null)} />
              </li>
            ) : (
              <li key={category.id} className="flex items-center gap-4 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{category.name}</p>
                  <p className="text-xs text-slate-500">
                    /{category.slug} · {category.productCount} products · sort {category.sortOrder}
                  </p>
                </div>
                <button
                  onClick={() => setEditingId(category.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label={`Edit ${category.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (!confirm(`Delete category "${category.name}"?`)) return;
                    startTransition(async () => {
                      const result = await deleteCategoryAction(category.id);
                      if (result.error) toast("error", result.error);
                      else toast("success", "Category deleted.");
                    });
                  }}
                  disabled={isPending || category.productCount > 0}
                  title={category.productCount > 0 ? "Move its products first" : "Delete"}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Delete ${category.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
}

function EditCategoryForm({ category, onDone }: { category: CategoryRow; onDone: () => void }) {
  const boundAction = updateCategoryAction.bind(null, category.id);
  const [state, formAction, isPending] = useActionState<AdminFormState, FormData>(boundAction, {});
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) {
      toast("success", "Category updated.");
      onDone();
    }
    if (state.error) toast("error", state.error);
  }, [state, toast, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <CategoryFormFields state={state} defaults={category} />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending && <Spinner className="h-4 w-4" />} Save
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          <X className="h-4 w-4" /> Cancel
        </Button>
      </div>
    </form>
  );
}
