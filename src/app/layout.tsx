import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { getSettings } from "@/lib/services/settings.service";
import { getAppUrl } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = `${settings.site_name} — ${settings.site_tagline}`;
  const description =
    "Buy high-quality backlinks, guest posts, niche edits and link insertions from real websites. Manual link building with fast delivery and full order tracking.";

  return {
    metadataBase: new URL(getAppUrl()),
    title: {
      default: title,
      template: `%s | ${settings.site_name}`,
    },
    description,
    openGraph: {
      type: "website",
      siteName: settings.site_name,
      title,
      description,
      url: getAppUrl(),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
