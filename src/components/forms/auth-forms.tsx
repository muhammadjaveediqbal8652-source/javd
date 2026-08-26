"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type AuthFormState } from "@/actions/auth";
import { Input, Label, FieldError, HelpText } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {state.error}
        </div>
      )}
      <div>
        <Label htmlFor="login-email">Email address</Label>
        <Input id="login-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
      </div>
      <div>
        <Label htmlFor="login-password">Password</Label>
        <Input id="login-password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Log in
      </Button>
      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-semibold text-brand-600 hover:text-brand-700"
        >
          Create one free
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(registerAction, {});

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {state.error}
        </div>
      )}
      <div>
        <Label htmlFor="reg-name">Full name</Label>
        <Input id="reg-name" name="name" autoComplete="name" required placeholder="Jane Smith" />
        <FieldError message={state.fieldErrors?.name} />
      </div>
      <div>
        <Label htmlFor="reg-email">Email address</Label>
        <Input id="reg-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
        <FieldError message={state.fieldErrors?.email} />
      </div>
      <div>
        <Label htmlFor="reg-password">Password</Label>
        <Input id="reg-password" name="password" type="password" autoComplete="new-password" required placeholder="At least 8 characters" />
        <FieldError message={state.fieldErrors?.password} />
        <HelpText>Minimum 8 characters with at least one letter and one number.</HelpText>
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Create account
      </Button>
      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-semibold text-brand-600 hover:text-brand-700"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
