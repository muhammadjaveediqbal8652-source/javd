import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordForm } from "@/components/dashboard/profile-forms";

export const metadata: Metadata = { title: "Change Password", robots: { index: false } };

export default async function ChangePasswordPage() {
  await requireUser("/dashboard/password");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Change Password</h1>
        <p className="mt-1 text-sm text-slate-500">
          Use a strong, unique password you don&apos;t use anywhere else.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Update your password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
