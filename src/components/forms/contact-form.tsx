"use client";

import { useActionState, useEffect } from "react";
import { Send } from "lucide-react";
import { submitContactAction, type ContactFormState } from "@/actions/contact";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function ContactForm() {
  const [state, formAction, isPending] = useActionState<ContactFormState, FormData>(
    submitContactAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Message sent! We'll get back to you shortly.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  if (state.success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <h2 className="text-lg font-semibold text-emerald-800">Message sent!</h2>
        <p className="mt-2 text-sm text-emerald-700">
          Thanks for reaching out — our team will reply to your email shortly.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Your name</Label>
          <Input id="contact-name" name="name" required placeholder="Jane Smith" />
          <FieldError message={state.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="contact-email">Email address</Label>
          <Input id="contact-email" name="email" type="email" required placeholder="jane@company.com" />
          <FieldError message={state.fieldErrors?.email} />
        </div>
      </div>
      <div>
        <Label htmlFor="contact-subject">Subject</Label>
        <Input id="contact-subject" name="subject" required placeholder="How can we help?" />
        <FieldError message={state.fieldErrors?.subject} />
      </div>
      <div>
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" name="message" required rows={6} placeholder="Tell us about your project or question…" />
        <FieldError message={state.fieldErrors?.message} />
      </div>
      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
        Send message
      </Button>
    </form>
  );
}
