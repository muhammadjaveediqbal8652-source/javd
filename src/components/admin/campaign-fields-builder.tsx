"use client";

import { useState } from "react";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import {
  CAMPAIGN_FIELD_PRESETS,
  CAMPAIGN_FIELD_TYPES,
  type CampaignField,
} from "@/lib/campaign-fields";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/utils";

/**
 * Admin builder for per-product campaign fields. Admins choose exactly which
 * details customers must submit at checkout — no code changes required.
 * Serializes to a hidden JSON input consumed by the product server action.
 */
export function CampaignFieldsBuilder({ initial }: { initial: CampaignField[] }) {
  const [fields, setFields] = useState<CampaignField[]>(initial);
  const [presetKey, setPresetKey] = useState("");

  function addPreset() {
    const preset = CAMPAIGN_FIELD_PRESETS.find((p) => p.key === presetKey);
    if (!preset || fields.some((f) => f.key === preset.key)) return;
    setFields((prev) => [...prev, { ...preset }]);
    setPresetKey("");
  }

  function addCustom() {
    let index = fields.length + 1;
    let key = `custom_field_${index}`;
    while (fields.some((f) => f.key === key)) key = `custom_field_${++index}`;
    setFields((prev) => [
      ...prev,
      { key, label: "New Field", type: "text", required: false, placeholder: "" },
    ]);
  }

  function update(index: number, patch: Partial<CampaignField>) {
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function remove(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  function move(index: number, direction: -1 | 1) {
    setFields((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="campaignFields" value={JSON.stringify(fields)} />

      {fields.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No campaign fields configured. Customers won&apos;t be asked for campaign details for
          this product.
        </p>
      )}

      <ul className="space-y-3">
        {fields.map((field, index) => (
          <li key={field.key} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-2 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  className="text-slate-300 hover:text-slate-600 disabled:opacity-30"
                  disabled={index === 0}
                  aria-label="Move up"
                >
                  <GripVertical className="h-4 w-4 rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  className="text-slate-300 hover:text-slate-600 disabled:opacity-30"
                  disabled={index === fields.length - 1}
                  aria-label="Move down"
                >
                  <GripVertical className="h-4 w-4 -rotate-90" />
                </button>
              </div>

              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">Label</label>
                  <Input
                    value={field.label}
                    onChange={(e) =>
                      update(index, {
                        label: e.target.value,
                        key: field.key.startsWith("custom_")
                          ? slugify(e.target.value).replace(/-/g, "_") || field.key
                          : field.key,
                      })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-500">Type</label>
                    <Select
                      value={field.type}
                      onChange={(e) => update(index, { type: e.target.value as CampaignField["type"] })}
                    >
                      {CAMPAIGN_FIELD_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t === "url" ? "URL" : t.charAt(0).toUpperCase() + t.slice(1)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex items-end justify-between gap-2 pb-1">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => update(index, { required: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      Required
                    </label>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${field.label}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {field.type !== "file" && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-500">
                      Placeholder (optional)
                    </label>
                    <Input
                      value={field.placeholder ?? ""}
                      onChange={(e) => update(index, { placeholder: e.target.value })}
                    />
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-1 gap-2">
          <Select value={presetKey} onChange={(e) => setPresetKey(e.target.value)} aria-label="Field preset">
            <option value="">Add a standard field…</option>
            {CAMPAIGN_FIELD_PRESETS.filter((p) => !fields.some((f) => f.key === p.key)).map(
              (preset) => (
                <option key={preset.key} value={preset.key}>
                  {preset.label}
                </option>
              )
            )}
          </Select>
          <Button type="button" variant="outline" onClick={addPreset} disabled={!presetKey}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        <Button type="button" variant="ghost" onClick={addCustom}>
          <Plus className="h-4 w-4" /> Custom field
        </Button>
      </div>
    </div>
  );
}
