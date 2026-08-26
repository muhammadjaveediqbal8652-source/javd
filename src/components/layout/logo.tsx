import Link from "next/link";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ siteName, light = false }: { siteName: string; light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label={`${siteName} home`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 shadow-sm">
        <Link2 className="h-4.5 w-4.5 text-white" />
      </span>
      <span className={cn("text-lg font-bold tracking-tight", light ? "text-white" : "text-slate-900")}>
        {siteName}
      </span>
    </Link>
  );
}
