import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ADVORA — Advertise Smarter. Reach Further.", template: "%s | ADVORA" },
  description: "ADVORA is an AI-powered marketing workspace to create advertising content, organize products and manage campaigns.",
  applicationName: "ADVORA",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], shortcut: ["/favicon.svg"], apple: [{ url: "/apple-icon.svg", type: "image/svg+xml" }] },
  openGraph: { title: "ADVORA — Advertise Smarter. Reach Further.", description: "Your AI-powered marketing workspace.", siteName: "ADVORA", type: "website" },
  twitter: { card: "summary_large_image", title: "ADVORA", description: "Your AI-powered marketing workspace." },
};

export const viewport: Viewport = { themeColor: "#0a0622", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="sw"><body className={inter.variable}><LanguageProvider>{children}</LanguageProvider></body></html>;
}
