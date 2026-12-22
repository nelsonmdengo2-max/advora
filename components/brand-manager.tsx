"use client";

import { useEffect, useState } from "react";
import { Building2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";

export interface Brand {
  id: string;
  name: string;
  industry: string | null;
  description: string | null;
  toneOfVoice: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  logoUrl: string | null;
  guidelines: string | null;
  productsCount?: number;
  campaignsCount?: number;
  createdAt: string;
}

const TONES = ["professional", "friendly", "bold", "luxury", "playful", "urgent"];

function emptyForm() {
  return {
    name: "",
    industry: "",
    description: "",
    toneOfVoice: "professional",
    primaryColor: "#4F46E5",
    secondaryColor: "#B6F36A",
    guidelines: "",
  };
}

export default function BrandManager({ workspaceId, plan }: { workspaceId: string; plan: string }) {
  const { t } = useLanguage();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(emptyForm());

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/brands?workspaceId=${encodeURIComponent(workspaceId)}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setBrands(data.brands || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setDialogOpen(true);
  }

  function openEdit(brand: Brand) {
    setEditingId(brand.id);
    setForm({
      name: brand.name,
      industry: brand.industry || "",
      description: brand.description || "",
      toneOfVoice: brand.toneOfVoice || "professional",
      primaryColor: brand.primaryColor || "#4F46E5",
      secondaryColor: brand.secondaryColor || "#B6F36A",
      guidelines: brand.guidelines || "",
    });
    setDialogOpen(true);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const body = {
        workspaceId,
        name: form.name.trim(),
        industry: form.industry.trim() || null,
        description: form.description.trim() || null,
        toneOfVoice: form.toneOfVoice,
        primaryColor: form.primaryColor,
        secondaryColor: form.secondaryColor,
        guidelines: form.guidelines.trim() || null,
      };
      const response = await fetch(editingId ? `/api/brands/${encodeURIComponent(editingId)}` : "/api/brands", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(editingId ? t("Mabadiliko yamehifadhiwa.") : t("Brendi imeundwa."));
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute brendi hii? Bidhaa na kampeni hazitafutwa, zitabaki bila brendi."))) return;
    try {
      const response = await fetch(`/api/brands/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufuta."));
      toast.success(t("Taarifa imefutwa."));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("BRAND CENTER").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Kituo cha brendi")}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {t("Fafanua brendi zako — sauti, rangi na miongozo — ili AI yetu itengeneze maudhui yenye mtiririko mmoja.")}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> {t("Ongeza brendi")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-cyan-200" /> {t("Brendi")}
            <Badge>{brands.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : brands.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Bado hujaunda brendi. Ongeza brendi yako ya kwanza ili AI itumie sauti yako.")}</p>
          ) : (
            brands.map((brand) => (
              <article key={brand.id} className="rounded-xl border border-white/[.07] bg-[#080d18] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-block h-4 w-4 shrink-0 rounded-full border border-white/20"
                        style={{ backgroundColor: brand.primaryColor || "#4F46E5" }}
                        aria-hidden="true"
                      />
                      <span
                        className="inline-block h-4 w-4 shrink-0 rounded-full border border-white/20"
                        style={{ backgroundColor: brand.secondaryColor || "#B6F36A" }}
                        aria-hidden="true"
                      />
                      <h3 className="font-semibold text-white">{brand.name}</h3>
                      {brand.toneOfVoice && <Badge variant="info">{t("Sauti:")} {brand.toneOfVoice}</Badge>}
                      {brand.industry && <Badge>{brand.industry}</Badge>}
                    </div>
                    {brand.description && <p className="mt-1.5 text-sm leading-6 text-slate-400">{brand.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                      <span>
                        <span className="text-slate-400">{t("Bidhaa")}: </span>
                        {brand.productsCount ?? 0}
                      </span>
                      <span>
                        <span className="text-slate-400">{t("Kampeni")}: </span>
                        {brand.campaignsCount ?? 0}
                      </span>
                    </div>
                    {brand.guidelines && (
                      <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs leading-5 text-slate-500">{brand.guidelines}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(brand)}>
                      <Pencil className="h-3.5 w-3.5" /> {t("Hariri")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(brand.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-300" /> {t("Futa")}
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editingId ? t("Hariri brendi") : t("Ongeza brendi")}>
        <form onSubmit={submit} className="space-y-4">
          <Label>
            {t("Jina la brendi")}
            <Input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Sekta (hiari)")}
              <Input maxLength={120} value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Sauti ya brendi")}
              <Select value={form.toneOfVoice} onChange={(e) => setForm({ ...form, toneOfVoice: e.target.value })} className="mt-2">
                {TONES.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </Select>
            </Label>
          </div>
          <Label>
            {t("Maelezo ya brendi (hiari)")}
            <Textarea rows={3} maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Rangi kuu")}
              <Input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} className="mt-2 h-11" />
            </Label>
            <Label>
              {t("Rangi pili")}
              <Input type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} className="mt-2 h-11" />
            </Label>
          </div>
          <Label>
            {t("Miongozo ya brendi (hiari)")}
            <Textarea
              rows={4}
              maxLength={8000}
              placeholder={t("Mfano: Tumia maneno rahisi, epuka misemo ya kiufundi, daima aufikisie mteja faida...")}
              value={form.guidelines}
              onChange={(e) => setForm({ ...form, guidelines: e.target.value })}
              className="mt-2"
            />
          </Label>
          <Button type="submit" className="w-full" loading={busy}>
            {t("Hifadhi mabadiliko")}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
