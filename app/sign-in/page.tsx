"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Brand } from "@/components/brand";

function messageFrom(data: unknown, fallback: string) {
  if (data && typeof data === "object") {
    const value = data as { message?: unknown; error?: unknown };
    if (typeof value.message === "string") return value.message;
    if (typeof value.error === "string") return value.error;
    if (value.error && typeof value.error === "object" && "message" in value.error && typeof value.error.message === "string") return value.error.message;
  }
  return fallback;
}

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) throw new Error(messageFrom(data, "Imeshindikana kuingia. Hakiki barua pepe na nenosiri."));
      router.replace("/dashboard"); router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Hitilafu ya mtandao. Jaribu tena.");
    } finally { setBusy(false); }
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080E1B] px-5 py-12 text-white">
    <div className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-blue-500/15 blur-[110px]"/>
    <div className="relative w-full max-w-[440px]">
      <div className="mb-8 flex justify-center"><Brand light/></div>
      <section className="rounded-[1.75rem] border border-white/10 bg-[#111B2D]/95 p-7 shadow-2xl shadow-black/30 sm:p-9">
        <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">KARIBU TENA</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Ingia kwenye ADVORA</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">Endelea kusimamia matangazo na kampeni zako.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium text-slate-200">Barua pepe
            <input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jina@biashara.com" className="mt-2 w-full rounded-xl border border-white/10 bg-[#091222] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-[#8BDDFB]/60 focus:ring-2 focus:ring-[#8BDDFB]/10"/>
          </label>
          <label className="block text-sm font-medium text-slate-200">Nenosiri
            <input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Weka nenosiri lako" className="mt-2 w-full rounded-xl border border-white/10 bg-[#091222] px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-[#8BDDFB]/60 focus:ring-2 focus:ring-[#8BDDFB]/10"/>
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-200">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#B6F36A] px-5 py-3.5 text-sm font-extrabold text-[#111B25] transition hover:bg-[#C8FF7C] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Inaingia..." : "Ingia kwenye akaunti"}</button>
        </form>
        <p className="mt-7 text-center text-sm text-slate-400">Huna akaunti? <Link href="/sign-up" className="font-semibold text-[#A9E9FF] hover:text-white">Jisajili hapa</Link></p>
      </section>
      <p className="mt-6 text-center text-xs text-slate-600"><Link href="/" className="hover:text-slate-300">← Rudi kwenye ukurasa mkuu</Link></p>
    </div>
  </main>;
}
