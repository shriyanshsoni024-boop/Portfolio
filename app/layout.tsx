import type { Metadata } from "next";
import { Kanit } from "next/font/google";
import { SITE_META } from "@/lib/portfolio-data";
import "./globals.css";

const kanit = Kanit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-kanit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_META.siteUrl),
  title: SITE_META.title,
  description: SITE_META.description,
  alternates: {
    canonical: SITE_META.siteUrl,
  },
  openGraph: {
    type: "website",
    url: SITE_META.siteUrl,
    title: SITE_META.title,
    description: SITE_META.description,
    siteName: SITE_META.fullName,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
  },
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${kanit.variable} h-full antialiased dark`}>
      <body className="min-h-full bg-[#0C0C0C] font-sans text-[#D7E2EA] selection:bg-[#D7E2EA] selection:text-[#0C0C0C]">
        {children}
      </body>
    </html>
  );
}
