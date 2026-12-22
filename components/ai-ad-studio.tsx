"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

interface ProductOption {
  id: string;
  name: string;
  description: string | null;
  benefits: string | null;
  targetAudience: string | null;
}

interface AdResult {
  headline: string;
  caption: string;
  callToAction: string;
  hashtags: string[];
}

interface UsageInfo {
  used: number;
  limit: number;
}

const PLATFORMS = ["Facebook", "Instagram", "TikTok", "LinkedIn", "WhatsApp", "X"];
const TONES = ["persuasive", "professional", "friendly", "luxury", "playful", "creative"];
const IMPROVE_ACTIONS = ["rewrite", "shorten", "expand", "translate", "grammar"] as const;

export default function AiAdStudio({ workspaceId, plan }: { workspaceId: string; plan: string }) {
  const { t, locale } = useLanguage();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [form, setForm] = useState({
    productName: "",
    productDescription: "",
    audience: "",
    platform: "Facebook",
    language: "sw",
    tone: "persuasive",
    offer: "",
  });
  const [result, setResult] = useState<AdResult | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [improving, setImproving] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [productsRes, usageRes] = await Promise.all([
          fetch(`/api/products?workspaceId=${encodeURIComponent(workspaceId)}`),
          fetch(`/api/usage?workspaceId=${encodeURIComponent(workspaceId)}`),
        ]);
        const productsData = await productsRes.json().catch(() => null);
        if (productsRes.ok && productsData?.products) setProducts(productsData.products);
        const usageData = await usageRes.json().catch(() => null);
        if (usageRes.ok && usageData?.aiText) setUsage(usageData.aiText);
      } catch {
        /* non-blocking */
      }
    })();
  }, [workspaceId]);

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function pickProduct(id: string) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setForm((current) => ({
      ...current,
      productName: product.name,
      productDescription: product.description || current.productDescription,
      audience: product.targetAudience || current.audience,
    }));
  }

  async function generate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, workspaceId, language: form.language || locale }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kutengeneza tangazo."));
      setResult(data.result);
      if (data.usage) setUsage(data.usage);
      toast.success(t("Tangazo lako") + " ✓");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }

  async function improve(action: (typeof IMPROVE_ACTIONS)[number] | "tone") {
    if (!result) return;
    setImproving(action);
    try {
      const response = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, action, text: result.caption, language: form.language, tone: form.tone }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya mabadiliko."));
      setResult({ ...result, caption: data.text });
      if (data.usage) setUsage(data.usage);
      toast.success(t("Mabadiliko yamehifadhiwa."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setImproving(null);
    }
  }

  async function saveToLibrary() {
    if (!result) return;
    setSaving(true);
    try {
      const response = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          kind: "AD_COPY",
          platform: form.platform,
          language: form.language,
          tone: form.tone,
          productName: form.productName,
          payload: result,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(t("Imehifadhiwa kwenye maktaba."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setSaving(false);
    }
  }

  async function copyAll() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        [result.headline, result.caption, result.callToAction, result.hashtags.join(" ")].join("\n\n")
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("Imeshindikana kunakili. Tafadhali nakili mwenyewe."));
    }
  }

  const quotaPercent = usage && usage.limit !== -1 ? Math.min(100, Math.round((usage.used / Math.max(1, usage.limit)) * 100)) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-cyan-300/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="info">ADVORA AI STUDIO</Badge>
            {usage && (
              <span className="text-xs tabular-nums text-slate-400">
                {usage.used}/{usage.limit === -1 ? "∞" : usage.limit} · {t("Mwezi huu")}
              </span>
            )}
          </div>
          <CardTitle>{t("Tengeneza tangazo kwa AI")}</CardTitle>
          <p className="text-sm leading-6 text-slate-400">
            {t("Eleza bidhaa yako na AI itakuandalia maudhui ya tangazo yanayofaa jukwaa lako.")}
          </p>
          {usage && usage.limit !== -1 && (
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={quotaPercent >= 100 ? "h-full rounded-full bg-red-400" : "h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-300"}
                style={{ width: `${Math.max(2, quotaPercent)}%` }}
              />
            </div>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={generate} className="space-y-4">
            {products.length > 0 && (
              <Label>
                {t("Chagua bidhaa (hiari)")}
                <Select onChange={(e) => pickProduct(e.target.value)} defaultValue="" className="mt-2">
                  <option value="">—</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </Select>
                <span className="mt-1.5 block text-xs text-slate-500">{t("Tumia bidhaa kutoka maktaba yako ili kujaza fomu haraka.")}</span>
              </Label>
            )}
            <Label>
              {t("Jina la bidhaa au huduma")}
              <Input required minLength={2} maxLength={120} value={form.productName} onChange={(e) => update("productName", e.target.value)} className="mt-2" />
            </Label>
            <Label>
              {t("Maelezo ya bidhaa")}
              <Textarea required minLength={5} maxLength={1200} rows={4} value={form.productDescription} onChange={(e) => update("productDescription", e.target.value)} className="mt-2" placeholder={t("Eleza faida na sifa halisi za bidhaa...")} />
            </Label>
            <Label>
              {t("Walengwa")}
              <Input maxLength={300} value={form.audience} onChange={(e) => update("audience", e.target.value)} className="mt-2" />
            </Label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Label>
                {t("Jukwaa")}
                <Select value={form.platform} onChange={(e) => update("platform", e.target.value)} className="mt-2">
                  {PLATFORMS.map((platform) => (
                    <option key={platform}>{platform}</option>
                  ))}
                </Select>
              </Label>
              <Label>
                {t("Lugha")}
                <Select value={form.language} onChange={(e) => update("language", e.target.value)} className="mt-2">
                  <option value="sw">Kiswahili</option>
                  <option value="en">English</option>
                </Select>
              </Label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Label>
                {t("Mtindo")}
                <Select value={form.tone} onChange={(e) => update("tone", e.target.value)} className="mt-2">
                  {TONES.map((tone) => (
                    <option key={tone} value={tone}>
                      {t({ persuasive: "Ushawishi", professional: "Kitaalamu", friendly: "Kirafiki", luxury: "Premium", playful: "Changamfu", creative: "Ubunifu" }[tone] ?? tone)}
                    </option>
                  ))}
                </Select>
              </Label>
              <Label>
                {t("Ofa (hiari)")}
                <Input maxLength={300} value={form.offer} onChange={(e) => update("offer", e.target.value)} className="mt-2" />
              </Label>
            </div>
            <Button type="submit" variant="accent" className="w-full min-h-12" loading={loading}>
              <Sparkles className="h-4 w-4" /> {loading ? t("AI inaandaa tangazo…") : t("Tengeneza tangazo")}
            </Button>
            {usage && usage.limit !== -1 && usage.used >= usage.limit && (
              <p className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-200">
                {t("Umefika ukomo wa tangazo za AI wa mpango wako mwezi huu. Boresha mpango ili kuendelea.")}{" "}
                <Link href="/dashboard/billing" className="font-bold underline">
                  {t("Boresha mpango")}
                </Link>
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{t("Tangazo lako")}</CardTitle>
          {result && (
            <Button size="sm" variant="outline" onClick={copyAll}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {t("Nakili tangazo lote")}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#080d18] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-slate-500">{t("KICHWA")}</p>
                </div>
                <p className="mt-2 font-bold">{result.headline}</p>
              </div>
              <div className="rounded-xl bg-[#080d18] p-4">
                <p className="text-xs font-semibold text-slate-500">CAPTION</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-200">{result.caption}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[.06] pt-3">
                  {IMPROVE_ACTIONS.map((action) => (
                    <button
                      key={action}
                      type="button"
                      disabled={improving !== null}
                      onClick={() => improve(action)}
                      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                    >
                      {improving === action ? t("Inapakia…") : t({ rewrite: "Andika tena", shorten: "Fupisha", expand: "Panua", translate: "Tafsiri", grammar: "Rekebisha sarufi" }[action])}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={improving !== null}
                    onClick={() => improve("tone")}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                  >
                    <Wand2 className="mr-1 inline h-3 w-3" /> {t("Badilisha mtindo")}
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-[#080d18] p-4">
                <p className="text-xs font-semibold text-slate-500">{t("WITO WA HATUA")}</p>
                <p className="mt-2 font-semibold text-cyan-200">{result.callToAction}</p>
              </div>
              <div className="rounded-xl bg-[#080d18] p-4">
                <p className="text-xs font-semibold text-slate-500">{t("HASHTAGS")}</p>
                <p className="mt-2 text-sm text-cyan-200">{result.hashtags.join(" ")}</p>
              </div>
              <Button variant="secondary" className="w-full" loading={saving} onClick={saveToLibrary}>
                {t("Hifadhi kwenye maktaba")}
              </Button>
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 text-center">
              <Sparkles className="h-10 w-10 text-cyan-300" aria-hidden="true" />
              <p className="mt-4 font-semibold">{t("Tangazo lako litaonekana hapa.")}</p>
              <p className="mt-2 max-w-xs text-sm text-slate-500">
                {locale === "sw" ? "Jaza fomu na bonyeza Tengeneza tangazo ili kupata maudhui yako." : "Complete the form and select Generate ad to create your content."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
