import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ADVORA",
  description: "Advertise Smarter. Reach Further."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sw">
      <body>{children}</body>
    </html>
  );
}
