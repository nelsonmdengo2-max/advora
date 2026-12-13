import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://advora.app"),
  title: { default: "ADVORA — Advertise Smarter. Reach Further.", template: "%s | ADVORA" },
  description: "ADVORA ni jukwaa la AI la kutengeneza matangazo, kupanga kampeni na kusimamia masoko ya biashara yako.",
  applicationName: "ADVORA",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: ["/favicon.svg"],
    apple: [{ url: "/apple-icon.svg", type: "image/svg+xml" }]
  },
  openGraph: {
    title: "ADVORA — Advertise Smarter. Reach Further.",
    description: "Your AI-powered marketing workspace.",
    siteName: "ADVORA",
    type: "website"
  },
  twitter: { card: "summary_large_image", title: "ADVORA", description: "Your AI-powered marketing workspace." }
};

export const viewport: Viewport = {
  themeColor: "#080E1B",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="sw"><body>{children}</body></html>;
}
