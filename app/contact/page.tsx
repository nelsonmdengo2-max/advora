"use client";

import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { Reveal } from "@/components/reveal";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export default function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), message: message.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Jaza jina, barua pepe na ujumbe sahihi."));
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
      toast.success(t("Ujumbe umepokelewa. Tutawasiliana nawe haraka iwezekanavyo."));
    } catch (err) {
      const message = err instanceof Error ? err.message : t("Hitilafu imetokea. Jaribu tena.");
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  const channels = [
    {
      icon: Phone,
      label: t("Simu"),
      value: "0768799110",
      href: "tel:+255768799110",
      chip: "bg-indigo-50 text-indigo-600 ring-indigo-100",
      valueClass: "text-indigo-700 hover:text-indigo-900",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "0768799110",
      href: "https://wa.me/255768799110",
      chip: "bg-lime-50 text-lime-600 ring-lime-100",
      valueClass: "text-lime-700 hover:text-lime-900",
    },
    {
      icon: Mail,
      label: t("Barua pepe"),
      value: "nelsonmdengo2@gmail.com",
      href: "mailto:nelsonmdengo2@gmail.com",
      chip: "bg-cyan-50 text-cyan-600 ring-cyan-100",
      valueClass: "text-cyan-700 hover:text-cyan-900",
    },
    {
      icon: MapPin,
      label: t("Ofisi"),
      value: t("Dar es Salaam, Tanzania"),
      chip: "bg-violet-50 text-violet-600 ring-violet-100",
      valueClass: "text-slate-700",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F8FD] text-[#0B1526]">
      {/* Ambient light background */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="advora-blob absolute -right-40 -top-48 h-[30rem] w-[30rem] rounded-full bg-gradient-to-br from-cyan-200/55 via-indigo-200/40 to-transparent blur-[110px]" />
        <div className="advora-blob-slow absolute -left-48 bottom-0 h-[26rem] w-[26rem] rounded-full bg-gradient-to-tr from-lime-200/50 to-transparent blur-[110px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-10">
          <Brand />
          <div className="flex items-center gap-3">
            <LanguageSwitcher tone="light" />
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_.9fr] lg:px-10">
        <Reveal>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">{t("Wasiliana nasi")}</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{t("Tuambie kuhusu biashara yako")}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              {t("Timu ya ADVORA iko tayari kukusaidia kuanza, kuchagua mpango, au kuunganisha mfumo na mahitaji yako.")}
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {channels.map((channel) => (
                <div key={channel.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200">
                  <div className="flex items-center gap-3">
                    <span className={"grid h-10 w-10 place-items-center rounded-2xl ring-1 " + channel.chip}>
                      <channel.icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-bold text-slate-900">{channel.label}</p>
                  </div>
                  <div className="mt-4">
                    {channel.href ? (
                      <a href={channel.href} target={channel.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={"text-base font-extrabold " + channel.valueClass}>
                        {channel.value}
                      </a>
                    ) : (
                      <p className={"text-base font-extrabold " + channel.valueClass}>{channel.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <h2 className="text-xl font-extrabold text-slate-900">{t("Tuma ujumbe")}</h2>
            {sent ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-7 text-emerald-800">
                {t("Ujumbe umepokelewa. Tutawasiliana nawe haraka iwezekanavyo.")}
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                <Label className="text-slate-700">
                  {t("Jina lako")}
                  <Input
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
                  />
                </Label>
                <Label className="text-slate-700">
                  {t("Barua pepe yako")}
                  <Input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
                  />
                </Label>
                <Label className="text-slate-700">
                  {t("Namba ya simu (hiari)")}
                  <Input
                    type="tel"
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
                    placeholder="+255…"
                  />
                </Label>
                <Label className="text-slate-700">
                  {t("Ujumbe wako")}
                  <Textarea
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-2 border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-indigo-100"
                    placeholder={t("Eleza kuhusu biashara yako na unavyotaka kutumia ADVORA…")}
                  />
                </Label>
                {error && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full shadow-lg shadow-lime-300/40" loading={busy}>
                  {busy ? t("Inatuma…") : t("Tuma ujumbe")}
                </Button>
              </form>
            )}
          </div>
        </Reveal>
      </section>

      <WhatsAppFloat />
    </main>
  );
}
