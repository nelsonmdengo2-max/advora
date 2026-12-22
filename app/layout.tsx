import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "ADVORA — Advertise Smarter. Reach Further.",
    template: "%s | ADVORA",
  },
  description:
    "ADVORA is an AI-powered marketing workspace to create advertising content and images, organize products and manage campaigns.",
  applicationName: "ADVORA",
  keywords: ["matangazo", "marketing", "AI", "Tanzania", "biashara", "advertising", "social media"],
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: ["/favicon.svg"],
    apple: [{ url: "/apple-icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "ADVORA — Advertise Smarter. Reach Further.",
    description: "Your AI-powered marketing workspace.",
    siteName: "ADVORA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ADVORA",
    description: "Your AI-powered marketing workspace.",
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F8FD",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sw">
      <body>
        <LanguageProvider>{children}</LanguageProvider>
        <Toaster
          theme="light"
          position="top-center"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid rgba(15,23,42,.10)",
              color: "#0b1526",
              boxShadow: "0 12px 40px rgba(15,23,42,.12)",
            },
          }}
        />
      </body>
    </html>
  );
}
