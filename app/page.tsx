import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <main style={{ maxWidth: 760, margin: "12vh auto", padding: 24, fontFamily: "Arial, sans-serif" }}>
      <p style={{ color: "#2563eb", fontWeight: 700 }}>ADVORA</p>
      <h1>Advertise Smarter. Reach Further.</h1>
      <p>AI-powered advertising and marketing automation for everyone.</p>
      <p>{session ? `Signed in as ${session.user.email}` : "Database and authentication foundation initialized."}</p>
      <p><a href="/api/health">API health check</a></p>
    </main>
  );
}
