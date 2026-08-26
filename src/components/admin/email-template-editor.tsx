"use client";

import { useActionState, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { updateEmailTemplateAction } from "@/actions/admin/misc";
import type { AdminFormState } from "@/actions/admin/products";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export type EmailTemplateRow = {
  id: string;
  key: string;
  name: string;
  subject: string;
  body: string;
  enabled: boolean;
};

export function EmailTemplateEditor({ template }: { template: EmailTemplateRow }) {
  const [open, setOpen] = useState(false);
  const boundAction = updateEmailTemplateAction.bind(null, template.key);
  const [state, formAction, isPending] = useActionState<AdminFormState, FormData>(boundAction, {});
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", `Template “${template.name}” saved.`);
    if (state.error) toast("error", state.error);
  }, [state, toast, template.name]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-900">{template.name}</span>
          <Badge tone={template.enabled ? "green" : "slate"}>
            {template.enabled ? "Enabled" : "Disabled"}
          </Badge>
        </div>
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <form action={formAction} className="space-y-4 border-t border-slate-100 px-6 py-5">
          <div>
            <Label htmlFor={`subject-${template.key}`}>Subject</Label>
            <Input id={`subject-${template.key}`} name="subject" defaultValue={template.subject} required />
            <FieldError message={state.fieldErrors?.subject} />
          </div>
          <div>
            <Label htmlFor={`body-${template.key}`}>Body</Label>
            <Textarea
              id={`body-${template.key}`}
              name="body"
              rows={9}
              defaultValue={template.body}
              required
              className="font-mono text-xs"
            />
            <FieldError message={state.fieldErrors?.body} />
            <p className="mt-1.5 text-xs text-slate-500">
              Available placeholders: {"{{name}}, {{order_number}}, {{total}}, {{order_url}}, {{dashboard_url}}, {{site_name}}, {{contact_email}}, {{delivery_info}}, {{reset_url}}"}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={template.enabled}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Enabled
            </label>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending && <Spinner className="h-4 w-4" />} Save template
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
