"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

function messageFrom(data: unknown, fallback: string) {
  if (data && typeof data === "object") {
    const value = data as { message?: unknown; error?: unknown };
    if (typeof value.message === "string") return value.message;
    if (typeof value.error === "string") return value.error;
    if (value.error && typeof value.error === "object" && "message" in value.error && typeof value.error.message === "string") {
      return value.error.message;
    }
  }
  return fallback;
}

export default function SignIn() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(messageFrom(data, t("Imeshindikana kuingia. Hakiki barua pepe na nenosiri.")));
      toast.success(t("Karibu tena"));
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : t("Hitilafu ya mtandao. Jaribu tena.");
      setError(message);
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F8FD] px-5 py-12 text-[#0B1526]">
      <div className="absolute right-5 top-5">
        <LanguageSwitcher tone="light" />
      </div>
      <div className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-200/60 to-cyan-200/40 blur-[110px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-28 h-80 w-80 rounded-full bg-gradient-to-tr from-lime-200/60 to-transparent blur-[110px]" aria-hidden="true" />
      <div className="relative w-full max-w-[440px]">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-7 shadow-[0_30px_80px_-24px_rgba(30,41,89,.25)] backdrop-blur-xl sm:p-9">
          <p className="text-[11px] font-extrabold tracking-[.2em] text-indigo-600">{t("Karibu tena").toUpperCase()}</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{t("Ingia kwenye ADVORA")}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("Endelea kusimamia workspace yako ya masoko.")}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <Label className="text-slate-700">
              {t("Barua pepe")}
              <Input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@business.com"
                className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
              />
            </Label>
            <Label className="text-slate-700">
              {t("Nenosiri")}
              <Input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("Weka nenosiri")}
                className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
              />
            </Label>
            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full min-h-12 shadow-lg shadow-lime-300/40" loading={busy}>
              {busy ? t("Inaingia…") : t("Ingia")}
            </Button>
            <p className="text-center">
              <Link href="/forgot-password" className="text-sm font-semibold text-slate-500 hover:text-indigo-600">
                {t("Umesahau nenosiri?")}
              </Link>
            </p>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            {t("Huna akaunti?")}{" "}
            <Link href="/sign-up" className="font-extrabold text-indigo-600 hover:text-indigo-800">
              {t("Jisajili hapa")}
            </Link>
          </p>
        </section>
        <p className="mt-6 text-center text-xs font-medium text-slate-500">
          <Link href="/" className="hover:text-indigo-600">
            ← {t("Nyumbani")}
          </Link>
        </p>
      </div>
    </main>
  );
}
