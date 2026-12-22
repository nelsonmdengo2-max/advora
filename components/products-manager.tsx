"use client";

import { useEffect, useMemo, useState } from "react";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatMoney } from "@/lib/utils";

export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: string | null;
  currency: string;
  benefits: string | null;
  features: string | null;
  targetAudience: string | null;
  available: boolean;
  createdAt: string;
}

const emptyForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  benefits: "",
  features: "",
  targetAudience: "",
  available: "true",
};

export default function ProductsManager({ workspaceId, plan }: { workspaceId: string; plan: string }) {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/products?workspaceId=${encodeURIComponent(workspaceId)}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setProducts(data.products || []);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        (product.category || "").toLowerCase().includes(q) ||
        (product.description || "").toLowerCase().includes(q)
    );
  }, [products, query]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || "",
      category: product.category || "",
      price: product.price || "",
      benefits: product.benefits || "",
      features: product.features || "",
      targetAudience: product.targetAudience || "",
      available: product.available ? "true" : "false",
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
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        price: form.price.trim() || null,
        benefits: form.benefits.trim() || null,
        features: form.features.trim() || null,
        targetAudience: form.targetAudience.trim() || null,
        available: form.available === "true",
      };
      const response = await fetch(editingId ? `/api/products/${encodeURIComponent(editingId)}` : "/api/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(editingId ? t("Mabadiliko yamehifadhiwa.") : t("Bidhaa imehifadhiwa."));
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute bidhaa hii?"))) return;
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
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
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Maktaba ya bidhaa").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Bidhaa na huduma")}</h1>
          <p className="mt-2 text-sm text-slate-400">{t("Maktaba ya bidhaa na huduma zako inatumika kwenye AI Studio na kampeni.")}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> {t("Ongeza bidhaa")}
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Tafuta bidhaa…")} className="pl-10" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-cyan-200" /> {t("Maktaba ya bidhaa")}
            <Badge>{products.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-20 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{query ? t("Bado hujaongeza bidhaa.") : t("Bado hujaongeza bidhaa.")}</p>
          ) : (
            filtered.map((product) => (
              <article key={product.id} className="rounded-xl border border-white/[.07] bg-[#080d18] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">{product.name}</h3>
                      {product.category && <Badge variant="info">{product.category}</Badge>}
                      {!product.available && <Badge variant="warning">{t("Imesimama")}</Badge>}
                      {product.price && <Badge variant="lime">{formatMoney(product.price, product.currency)}</Badge>}
                    </div>
                    {product.description && <p className="mt-1.5 text-sm leading-6 text-slate-400">{product.description}</p>}
                    {product.benefits && (
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        <span className="font-semibold text-slate-400">{t("Faida (hiari)")}:</span> {product.benefits}
                      </p>
                    )}
                    {product.targetAudience && (
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-semibold text-slate-400">{t("Walengwa")}:</span> {product.targetAudience}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(product)}>
                      <Pencil className="h-3.5 w-3.5" /> {t("Hariri")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(product.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-300" /> {t("Futa")}
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editingId ? t("Hariri bidhaa") : t("Ongeza bidhaa")}>
        <form onSubmit={submit} className="space-y-4">
          <Label>
            {t("Jina la bidhaa au huduma")}
            <Input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2" />
          </Label>
          <Label>
            {t("Maelezo ya bidhaa")}
            <Textarea rows={3} maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Aina/kundi (hiari)")}
              <Input maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Bei (hiari)")}
              <Input type="number" min="0" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-2" placeholder="15000" />
            </Label>
          </div>
          <Label>
            {t("Faida (hiari)")}
            <Textarea rows={2} maxLength={500} value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Vipengele (hiari)")}
              <Input maxLength={500} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Walengwa (hiari)")}
              <Input maxLength={300} value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="mt-2" />
            </Label>
          </div>
          <Label>
            {t("Inapatikana kwa mauzo")}
            <Select value={form.available} onChange={(e) => setForm({ ...form, available: e.target.value })} className="mt-2">
              <option value="true">✓</option>
              <option value="false">✕</option>
            </Select>
          </Label>
          <Button type="submit" className="w-full" loading={busy}>
            {t("Hifadhi bidhaa")}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
