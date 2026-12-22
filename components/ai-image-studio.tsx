"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, ImagePlus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label, Select, Textarea } from "@/components/ui/field";

interface ProductOption {
  id: string;
  name: string;
  description: string | null;
}

interface GalleryItem {
  id: string;
  name: string | null;
  prompt: string | null;
  format: string | null;
  createdAt: string;
}

const FORMATS = [
  { value: "square", label: "Mraba 1:1 (post)", size: "1024x1024" },
  { value: "story", label: "Hadithi 9:16 (story/reel)", size: "720x1440" },
  { value: "portrait", label: "Wima 3:4 (post)", size: "864x1152" },
  { value: "landscape", label: "Upana 16:9 (banner)", size: "1344x768" },
  { value: "wide", label: "Mpana zaidi 2:1 (banner)", size: "1440x720" },
];

export default function AiImageStudio({ workspaceId, plan }: { workspaceId: string; plan: string }) {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState("");
  const [format, setFormat] = useState("square");
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [productId, setProductId] = useState("");
  const [result, setResult] = useState<GalleryItem | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingGallery, setLoadingGallery] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [productsRes, usageRes, mediaRes] = await Promise.all([
          fetch(`/api/products?workspaceId=${encodeURIComponent(workspaceId)}`),
          fetch(`/api/usage?workspaceId=${encodeURIComponent(workspaceId)}`),
          fetch(`/api/media?workspaceId=${encodeURIComponent(workspaceId)}`),
        ]);
        const productsData = await productsRes.json().catch(() => null);
        if (productsRes.ok && productsData?.products) setProducts(productsData.products);
        const usageData = await usageRes.json().catch(() => null);
        if (usageRes.ok && usageData?.aiImage) setUsage(usageData.aiImage);
        const mediaData = await mediaRes.json().catch(() => null);
        if (mediaRes.ok && mediaData?.media) setGallery(mediaData.media);
      } finally {
        setLoadingGallery(false);
      }
    })();
  }, [workspaceId]);

  function pickProduct(id: string) {
    setProductId(id);
    const product = products.find((p) => p.id === id);
    if (product?.description && !prompt.trim()) {
      setPrompt(`${product.name}: ${product.description}`);
    }
  }

  async function generate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, prompt: prompt.trim(), format }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kutengeneza picha."));
      const item: GalleryItem = { id: data.id, name: data.name ?? null, prompt: prompt.trim(), format, createdAt: new Date().toISOString() };
      setResult(item);
      setGallery((current) => [item, ...current]);
      if (data.usage) setUsage(data.usage);
      toast.success(t("Picha yako") + " ✓");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute picha hii?"))) return;
    try {
      const response = await fetch(`/api/media/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error(t("Imeshindikana kufuta."));
      setGallery((current) => current.filter((item) => item.id !== id));
      if (result?.id === id) setResult(null);
      toast.success(t("Picha imefutwa."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  const quotaPercent = usage && usage.limit !== -1 ? Math.min(100, Math.round((usage.used / Math.max(1, usage.limit)) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-cyan-300/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="info">ADVORA IMAGE STUDIO</Badge>
              {usage && (
                <span className="text-xs tabular-nums text-slate-400">
                  {usage.used}/{usage.limit === -1 ? "∞" : usage.limit} · {t("Mwezi huu")}
                </span>
              )}
            </div>
            <CardTitle>{t("Tengeneza picha kwa AI")}</CardTitle>
            <p className="text-sm leading-6 text-slate-400">
              {t("Eleza picha ya tangazo unayotaka na AI itaikulezea. Chagua umbizo unaofaa jukwaa lako.")}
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
                  <Select onChange={(e) => pickProduct(e.target.value)} value={productId} className="mt-2">
                    <option value="">—</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </Select>
                </Label>
              )}
              <Label>
                {t("Maelezo ya picha")}
                <Textarea
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="mt-2"
                  placeholder={t("Eleza picha: bidhaa, mandhari, rangi na mtindo…")}
                />
              </Label>
              <Label>
                {t("Umbizo")}
                <Select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-2">
                  {FORMATS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {t(item.label)}
                    </option>
                  ))}
                </Select>
              </Label>
              <Button type="submit" variant="accent" className="w-full min-h-12" loading={loading}>
                <ImagePlus className="h-4 w-4" /> {loading ? t("AI inachora picha…") : t("Tengeneza picha")}
              </Button>
              {usage && usage.limit !== -1 && usage.used >= usage.limit && (
                <p className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-200">
                  {t("Umefika ukomo wa picha za AI wa mpango wako mwezi huu. Boresha mpango ili kuendelea.")}{" "}
                  <Link href="/dashboard/billing" className="font-bold underline">
                    {t("Boresha mpango")}
                  </Link>
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Picha yako")}</CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/media/${result.id}`}
                  alt={result.prompt || "AI generated"}
                  className="w-full rounded-xl border border-white/10"
                />
                <div className="flex gap-2">
                  <a href={`/api/media/${result.id}?download=1`} download className="flex-1">
                    <Button variant="secondary" className="w-full">
                      <Download className="h-4 w-4" /> {t("Pakua")}
                    </Button>
                  </a>
                  <Button variant="outline" onClick={() => remove(result.id)}>
                    <Trash2 className="h-4 w-4" /> {t("Futa")}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 text-center">
                <Sparkles className="h-10 w-10 text-cyan-300" aria-hidden="true" />
                <p className="mt-4 font-semibold">{t("Picha zako zitaonekana hapa.")}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("Maktaba ya picha")}</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingGallery ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="aspect-square animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : gallery.length === 0 ? (
            <p className="text-sm text-slate-500">{t("Hakuna picha bado.")}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {gallery.map((item) => (
                <figure key={item.id} className="group relative overflow-hidden rounded-xl border border-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/api/media/${item.id}`} alt={item.prompt || "AI generated"} className="aspect-square w-full object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/70 px-2 py-1.5 opacity-0 transition group-hover:opacity-100">
                    <a href={`/api/media/${item.id}?download=1`} download aria-label={t("Pakua")} className="rounded-md p-1 text-slate-200 hover:text-white">
                      <Download className="h-3.5 w-3.5" />
                    </a>
                    <button type="button" onClick={() => remove(item.id)} aria-label={t("Futa")} className="rounded-md p-1 text-red-300 hover:text-red-200">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
