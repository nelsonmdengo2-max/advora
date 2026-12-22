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

export default function SignUp() {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(t("Nenosiri liwe na angalau herufi 8."));
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password, locale }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(messageFrom(data, t("Imeshindikana kufungua akaunti. Hakiki taarifa zako.")));
      toast.success(t("Karibu ADVORA"));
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
      <div className="pointer-events-none absolute -left-36 -top-40 h-96 w-96 rounded-full bg-gradient-to-br from-cyan-200/60 to-indigo-200/40 blur-[110px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -right-28 h-80 w-80 rounded-full bg-gradient-to-tl from-lime-200/60 to-transparent blur-[110px]" aria-hidden="true" />
      <div className="relative w-full max-w-[460px]">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-7 shadow-[0_30px_80px_-24px_rgba(30,41,89,.25)] backdrop-blur-xl sm:p-9">
          <p className="text-[11px] font-extrabold tracking-[.2em] text-indigo-600">ADVORA WORKSPACE</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{t("Tengeneza akaunti yako ya ADVORA")}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("Tengeneza workspace yako na anza kutumia mfumo.")}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <Label className="text-slate-700">
              {t("Jina kamili")}
              <Input
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("Jina kamili")}
                className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
              />
            </Label>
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
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("Angalau herufi 8")}
                className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
              />
              <span className="mt-2 block text-xs text-slate-500">{t("Angalau herufi 8")}</span>
            </Label>
            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full min-h-12 shadow-lg shadow-lime-300/40" loading={busy}>
              {busy ? t("Inatengeneza…") : t("Tengeneza akaunti")}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            {t("Una akaunti tayari?")}{" "}
            <Link href="/sign-in" className="font-extrabold text-indigo-600 hover:text-indigo-800">
              {t("Ingia hapa")}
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
