"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await fetch("/api/support/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setSent(true);
    } catch {
      toast.error(t("Hitilafu ya mtandao. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F8FD] px-5 py-12 text-[#0B1526]">
      <div className="absolute right-5 top-5">
        <LanguageSwitcher tone="light" />
      </div>
      <div className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-gradient-to-br from-sky-200/60 to-indigo-200/40 blur-[110px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-28 h-80 w-80 rounded-full bg-gradient-to-tr from-lime-200/60 to-transparent blur-[110px]" aria-hidden="true" />
      <div className="relative w-full max-w-[440px]">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-7 shadow-[0_30px_80px_-24px_rgba(30,41,89,.25)] backdrop-blur-xl sm:p-9">
          <p className="text-[11px] font-extrabold tracking-[.2em] text-indigo-600">ADVORA</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{t("Umesahau nenosiri?")}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {t("Weka barua pepe yako na tutakupeleka maelekezo ya kubadilisha nenosiri.")}
          </p>
          {sent ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-7 text-emerald-800">
                {t("Maelekezo yametumwa. Kama barua pepe hii ina akaunti, utapata maelekezo ya kubadilisha nenosiri.")}
              </p>
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
                {t("Kumbuka: huduma ya barua pepe bado iko kwenye majaribio kwa MVP hii — wasiliana nasi kwa msaada wa kubadilisha nenosiri.")}
              </p>
            </div>
          ) : (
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
              <Button type="submit" className="w-full min-h-12 shadow-lg shadow-lime-300/40" loading={busy}>
                {busy ? t("Inatuma…") : t("Tuma maelekezo")}
              </Button>
            </form>
          )}
          <p className="mt-6 text-center text-sm text-slate-600">
            <Link href="/sign-in" className="font-extrabold text-indigo-600 hover:text-indigo-800">
              ← {t("Ingia kwenye ADVORA")}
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
