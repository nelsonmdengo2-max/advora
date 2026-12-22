"use client";

import { useCallback, useEffect, useState } from "react";
import { BookmarkPlus, Eye, Plus, Radar, Search, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatDate, truncate } from "@/lib/utils";

interface Competitor {
  id: string;
  name: string;
  website: string | null;
  industry: string | null;
  platform: string | null;
  handle: string | null;
  notes: string | null;
  researchSummary: string | null;
  researchAt: string | null;
  savedAdsCount: number;
}

interface SavedAd {
  id: string;
  platform: string;
  headline: string;
  hook: string | null;
  format: string | null;
  notes: string | null;
  competitor: { id: string; name: string } | null;
  createdAt: string;
}

const PLATFORMS = ["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"];
const platformLabels: Record<string, string> = {
  FACEBOOK: "Facebook", INSTAGRAM: "Instagram", TIKTOK: "TikTok", YOUTUBE: "YouTube", LINKEDIN: "LinkedIn", X: "X", WHATSAPP: "WhatsApp",
};

export default function IntelligencePanel({ workspaceId }: { workspaceId: string }) {
  const { t, locale } = useLanguage();
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [ads, setAds] = useState<SavedAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const [viewing, setViewing] = useState<Competitor | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [form, setForm] = useState({ name: "", website: "", industry: "", platform: "", handle: "", notes: "" });
  const [adForm, setAdForm] = useState({ platform: "FACEBOOK", headline: "", hook: "", format: "", notes: "", competitorId: "" });

  const load = useCallback(async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        fetch(`/api/intelligence/competitors?workspaceId=${workspaceId}`),
        fetch(`/api/intelligence/ads?workspaceId=${workspaceId}`),
      ]);
      if (cRes.ok) setCompetitors((await cRes.json()).competitors ?? []);
      if (aRes.ok) setAds((await aRes.json()).ads ?? []);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  const addCompetitor = async () => {
    if (!form.name.trim()) {
      toast.error(t("Andika jina la mdindani."));
      return;
    }
    try {
      const res = await fetch("/api/intelligence/competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      toast.success(t("Mdindani amehifadhiwa."));
      setAddOpen(false);
      setForm({ name: "", website: "", industry: "", platform: "", handle: "", notes: "" });
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    }
  };

  const runResearch = async (competitor: Competitor) => {
    setBusyId(competitor.id);
    try {
      const res = await fetch("/api/intelligence/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, competitorId: competitor.id, language: locale }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      toast.success(t("Utafiti wa AI umekamilika."));
      load();
      setViewing(data.competitor);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    } finally {
      setBusyId(null);
    }
  };

  const deleteCompetitor = async (id: string) => {
    if (!window.confirm(t("Ondoa mdindani hii pamoja na tangazo zake zilizohifadhiwa?"))) return;
    const res = await fetch(`/api/intelligence/competitors/${id}?workspaceId=${workspaceId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("Mdindani ameondolewa."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const saveAd = async () => {
    if (!adForm.headline.trim()) {
      toast.error(t("Andika kichwa cha tangazo."));
      return;
    }
    try {
      const res = await fetch("/api/intelligence/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, ...adForm, competitorId: adForm.competitorId || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      toast.success(t("Tangazo limehifadhiwa kwenye inspirations."));
      setAdOpen(false);
      setAdForm({ platform: "FACEBOOK", headline: "", hook: "", format: "", notes: "", competitorId: "" });
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    }
  };

  const deleteAd = async (id: string) => {
    const res = await fetch(`/api/intelligence/ads/${id}?workspaceId=${workspaceId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("Tangazo limeondolewa."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const filtered = competitors.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [c.name, c.industry, c.website, c.handle].some((v) => v?.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Radar className="h-4 w-4 text-indigo-600" /> {t("Wadindani wanaofuatiliwa")} ({competitors.length})
          </CardTitle>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> {t("Ongeza mdindani")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Tafuta mdindani...")} />
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">{t("Inapakia...")}</p>
          ) : filtered.length === 0 ? (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {t("Hakuna wadindani bado. Ongeza mdindani, kisha fanya utafiti kwa AI ili kupata uchambuzi wa masoko.")}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((competitor) => (
                <div key={competitor.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">{competitor.name}</p>
                        <p className="text-xs text-slate-500">
                          {competitor.industry || "—"}
                          {competitor.platform ? ` · ${competitor.platform}` : ""}
                          {competitor.handle ? ` · ${competitor.handle}` : ""}
                        </p>
                      </div>
                      {competitor.researchSummary && <Badge variant="success">{t("Utafiti uko")}</Badge>}
                    </div>
                    {competitor.researchSummary && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{truncate(competitor.researchSummary, 140)}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-400">{t("Tangazo zilizohifadhiwa")}: {competitor.savedAdsCount}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => runResearch(competitor)} disabled={busyId === competitor.id}>
                      <Sparkles className="h-3.5 w-3.5" /> {busyId === competitor.id ? t("Inatafiti...") : t("Fanya utafiti kwa AI")}
                    </Button>
                    {competitor.researchSummary && (
                      <Button size="sm" variant="outline" onClick={() => setViewing(competitor)}>
                        <Eye className="h-3.5 w-3.5" /> {t("Soma")}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => deleteCompetitor(competitor.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <BookmarkPlus className="h-4 w-4 text-indigo-600" /> {t("Machapisho ya inspiration")} ({ads.length})
          </CardTitle>
          <Button size="sm" onClick={() => setAdOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> {t("Hifadhi tangazo")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="rounded-lg bg-amber-50 px-4 py-2.5 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-100">
            {t("Kumbuka: tangazo hapa ni mifano ya umma uliyoiona wewe. ADVORA haiithibitishi kama 'winning ad' bila data ya utendaji halisi.")}
          </p>
          {ads.length === 0 ? (
            <p className="text-sm text-slate-500">{t("Bado hakuna tangazo lililohifadhiwa.")}</p>
          ) : (
            <div className="space-y-3">
              {ads.map((ad) => (
                <div key={ad.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">{ad.headline}</p>
                    <p className="text-xs text-slate-500">
                      {platformLabels[ad.platform] ?? ad.platform}
                      {ad.competitor ? ` · ${ad.competitor.name}` : ""}
                      {ad.format ? ` · ${ad.format}` : ""}
                      {` · ${formatDate(ad.createdAt)}`}
                    </p>
                    {ad.hook && <p className="mt-1 text-xs text-slate-600">{ad.hook}</p>}
                    {ad.notes && <p className="mt-1 text-xs text-slate-500 italic">{ad.notes}</p>}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => deleteAd(ad.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title={t("Ongeza mdindani")}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="cp-name">{t("Jina la mdindani")}</Label>
            <Input id="cp-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Biashara Investment Ltd" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="cp-site">{t("Tovuti")}</Label>
              <Input id="cp-site" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="example.co.tz" />
            </div>
            <div>
              <Label htmlFor="cp-industry">{t("Sekta")}</Label>
              <Input id="cp-industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Ndege za kulevya" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="cp-platform">{t("Jukwaa kuu")}</Label>
              <Select id="cp-platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                <option value="">{t("Bila")}</option>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{platformLabels[p]}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="cp-handle">{t("Handle")}</Label>
              <Input id="cp-handle" value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} placeholder="@competitor" />
            </div>
          </div>
          <div>
            <Label htmlFor="cp-notes">{t("Ushauri wako wa ndani")}</Label>
            <Textarea id="cp-notes" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder={t("Umeona nini kwenye matangazo yao? Mauzo yao ni yapi?")} />
          </div>
          <Button onClick={addCompetitor} className="w-full">{t("Hifadhi mdindani")}</Button>
        </div>
      </Dialog>

      <Dialog open={adOpen} onClose={() => setAdOpen(false)} title={t("Hifadhi tangazo la inspiration")}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ad-platform">{t("Jukwaa")}</Label>
              <Select id="ad-platform" value={adForm.platform} onChange={(e) => setAdForm({ ...adForm, platform: e.target.value })}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{platformLabels[p]}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="ad-competitor">{t("Mdindani (hiari)")}</Label>
              <Select id="ad-competitor" value={adForm.competitorId} onChange={(e) => setAdForm({ ...adForm, competitorId: e.target.value })}>
                <option value="">{t("Bila")}</option>
                {competitors.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="ad-headline">{t("Kichwa cha tangazo")}</Label>
            <Input id="ad-headline" value={adForm.headline} onChange={(e) => setAdForm({ ...adForm, headline: e.target.value })} placeholder={t("Mfano: Punguzo 50% kwa wateja wapya")} />
          </div>
          <div>
            <Label htmlFor="ad-hook">{t("Hook / ujumbe mkuu")}</Label>
            <Textarea id="ad-hook" rows={3} value={adForm.hook} onChange={(e) => setAdForm({ ...adForm, hook: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ad-format">{t("Muundo")}</Label>
              <Input id="ad-format" value={adForm.format} onChange={(e) => setAdForm({ ...adForm, format: e.target.value })} placeholder={t("Video, picha, carousel...")} />
            </div>
            <div>
              <Label htmlFor="ad-notes">{t("Tathmini yako")}</Label>
              <Input id="ad-notes" value={adForm.notes} onChange={(e) => setAdForm({ ...adForm, notes: e.target.value })} placeholder={t("Nini kinafanya kazi?")} />
            </div>
          </div>
          <Button onClick={saveAd} className="w-full">{t("Hifadhi")}</Button>
        </div>
      </Dialog>

      <Dialog open={viewing !== null} onClose={() => setViewing(null)} title={viewing ? `${t("Uchambuzi")}: ${viewing.name}` : ""}>
        {viewing?.researchSummary ? (
          <div className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {viewing.researchSummary}
          </div>
        ) : (
          <p className="text-sm text-slate-500">{t("Bado hakuna utafiti. Bonyeza 'Fanya utafiti kwa AI'.")}</p>
        )}
      </Dialog>
    </div>
  );
}
