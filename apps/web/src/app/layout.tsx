import type { Metadata } from "next";
import { Outfit, Source_Sans_3 } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Getero — Enterprise Operating System",
    template: "%s · Getero",
  },
  description:
    "Getero unifies CRM, HR, projects, learning, analytics, and AI into one multi-tenant enterprise platform.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${sourceSans.variable}`} suppressHydrationWarning>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
