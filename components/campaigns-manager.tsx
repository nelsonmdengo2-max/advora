"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Pencil, Plus, Send, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatDate, formatMoney } from "@/lib/utils";

export interface Campaign {
  id: string;
  name: string;
  description: string | null;
  objective: string;
  budget: string | null;
  currency: string;
  startDate: string | null;
  endDate: string | null;
  platforms: string[];
  targetAudience: string | null;
  status: string;
  postsCount?: number;
  createdAt: string;
}

const OBJECTIVES = ["AWARENESS", "TRAFFIC", "LEADS", "SALES", "ENGAGEMENT", "PRODUCT_PROMOTION", "APP_PROMOTION"];
const STATUSES = ["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED", "SCHEDULED", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"];
const PLATFORMS = ["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X"];

const objectiveLabels: Record<string, string> = {
  AWARENESS: "Ufahamu wa brand",
  TRAFFIC: "Trafiki",
  LEADS: "Leads",
  SALES: "Mauzo",
  ENGAGEMENT: "Ushiriki",
  PRODUCT_PROMOTION: "Ukuaji wa bidhaa",
  APP_PROMOTION: "Ukuaji wa app",
};

const statusLabels: Record<string, string> = {
  DRAFT: "Rasimu",
  PENDING_APPROVAL: "Inasubiri idhini",
  APPROVED: "Imeidhinishwa",
  REJECTED: "Imekataliwa",
  SCHEDULED: "Imepangwa",
  ACTIVE: "Inaendelea",
  PAUSED: "Imesimama",
  COMPLETED: "Imekamilika",
  ARCHIVED: "Imehifadhiwa",
};

const statusVariants: Record<string, "default" | "success" | "warning" | "danger" | "info" | "lime"> = {
  DRAFT: "default",
  PENDING_APPROVAL: "warning",
  APPROVED: "lime",
  REJECTED: "danger",
  SCHEDULED: "info",
  ACTIVE: "success",
  PAUSED: "warning",
  COMPLETED: "lime",
  ARCHIVED: "default",
};

const platformLabels: Record<string, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  LINKEDIN: "LinkedIn",
  X: "X",
};

function toDateInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export default function CampaignsManager({ workspaceId, plan }: { workspaceId: string; plan: string }) {
  const { t } = useLanguage();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    objective: "AWARENESS",
    budget: "",
    startDate: "",
    endDate: "",
    targetAudience: "",
    platforms: [] as string[],
    status: "DRAFT",
  });

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/campaigns?workspaceId=${encodeURIComponent(workspaceId)}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setCampaigns(data.campaigns || []);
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

  const activeCount = useMemo(() => campaigns.filter((c) => c.status === "ACTIVE").length, [campaigns]);

  function openCreate() {
    setEditingId(null);
    setForm({ name: "", description: "", objective: "AWARENESS", budget: "", startDate: "", endDate: "", targetAudience: "", platforms: [], status: "DRAFT" });
    setDialogOpen(true);
  }

  function openEdit(campaign: Campaign) {
    setEditingId(campaign.id);
    setForm({
      name: campaign.name,
      description: campaign.description || "",
      objective: campaign.objective,
      budget: campaign.budget || "",
      startDate: toDateInput(campaign.startDate),
      endDate: toDateInput(campaign.endDate),
      targetAudience: campaign.targetAudience || "",
      platforms: campaign.platforms || [],
      status: campaign.status,
    });
    setDialogOpen(true);
  }

  function togglePlatform(platform: string) {
    setForm((current) => ({
      ...current,
      platforms: current.platforms.includes(platform)
        ? current.platforms.filter((p) => p !== platform)
        : [...current.platforms, platform],
    }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const body = {
        workspaceId,
        name: form.name.trim(),
        description: form.description.trim() || null,
        objective: form.objective,
        budget: form.budget.trim() || null,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        targetAudience: form.targetAudience.trim() || null,
        platforms: form.platforms,
        status: form.status,
      };
      const response = await fetch(editingId ? `/api/campaigns/${encodeURIComponent(editingId)}` : "/api/campaigns", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(editingId ? t("Mabadiliko yamehifadhiwa.") : t("Kampeni imeundwa."));
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute kampeni hii na machapisho yake yote?"))) return;
    try {
      const response = await fetch(`/api/campaigns/${encodeURIComponent(id)}`, {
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

  /** Approval workflow: submit for approval, approve, or reject. */
  async function review(id: string, action: "submit" | "approve" | "reject") {
    if (action === "reject") {
      const note = window.prompt(t("Sababu ya kukataa (hiari):"));
      if (note === null) return;
      try {
        const response = await fetch(`/api/campaigns/${encodeURIComponent(id)}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workspaceId, action, note: note.trim() || undefined }),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya."));
        toast.success(t("Kampeni imerudishwa."));
        await load();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
      }
      return;
    }
    try {
      const response = await fetch(`/api/campaigns/${encodeURIComponent(id)}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, action }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya."));
      toast.success(action === "submit" ? t("Kampeni imetumwa kwa idhini.") : t("Kampeni imeidhinishwa. Sasa inaweza kuzinduliwa."));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Campaign Manager").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Kampeni za matangazo")}</h1>
          <p className="mt-2 text-sm text-slate-400">{t("Panga kampeni zako, weka bajeti na fuatilia hali ya kila moja.")}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> {t("Unda kampeni mpya")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-cyan-200" /> {t("Kampeni")}
            <Badge>{campaigns.length}</Badge>
            {activeCount > 0 && <Badge variant="success">{activeCount} {t("Inaendelea")}</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : campaigns.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Bado hujaanzisha kampeni.")}</p>
          ) : (
            campaigns.map((campaign) => (
              <article key={campaign.id} className="rounded-xl border border-white/[.07] bg-[#080d18] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">{campaign.name}</h3>
                      <Badge variant={statusVariants[campaign.status] ?? "default"}>{t(statusLabels[campaign.status] ?? campaign.status)}</Badge>
                      <Badge variant="info">{t(objectiveLabels[campaign.objective] ?? campaign.objective)}</Badge>
                    </div>
                    {campaign.description && <p className="mt-1.5 text-sm leading-6 text-slate-400">{campaign.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                      {campaign.budget && (
                        <span>
                          <span className="text-slate-400">{t("Bajeti:")} </span>
                          {formatMoney(campaign.budget, campaign.currency)}
                        </span>
                      )}
                      {campaign.startDate && (
                        <span>
                          <span className="text-slate-400">{t("Kuanza:")} </span>
                          {formatDate(campaign.startDate)}
                        </span>
                      )}
                      {campaign.endDate && (
                        <span>
                          <span className="text-slate-400">{t("Kumaliza:")} </span>
                          {formatDate(campaign.endDate)}
                        </span>
                      )}
                      <span>
                        <span className="text-slate-400">{t("Machapisho:")} </span>
                        {campaign.postsCount ?? 0}
                      </span>
                    </div>
                    {campaign.platforms.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {campaign.platforms.map((platform) => (
                          <Badge key={platform}>{platformLabels[platform] ?? platform}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-2">
                    {campaign.status === "DRAFT" && (
                      <Button size="sm" onClick={() => review(campaign.id, "submit")}>
                        <Send className="h-3.5 w-3.5" /> {t("Tuma kwa idhini")}
                      </Button>
                    )}
                    {campaign.status === "REJECTED" && (
                      <Button size="sm" onClick={() => review(campaign.id, "submit")}>
                        <Send className="h-3.5 w-3.5" /> {t("Tuma tena")}
                      </Button>
                    )}
                    {campaign.status === "PENDING_APPROVAL" && (
                      <>
                        <Button size="sm" onClick={() => review(campaign.id, "approve")}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> {t("Idhinisha")}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => review(campaign.id, "reject")}>
                          <XCircle className="h-3.5 w-3.5 text-red-300" /> {t("Kataa")}
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="outline" onClick={() => openEdit(campaign)}>
                      <Pencil className="h-3.5 w-3.5" /> {t("Hariri")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(campaign.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-300" /> {t("Futa")}
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editingId ? t("Hariri") : t("Unda kampeni mpya")}>
        <form onSubmit={submit} className="space-y-4">
          <Label>
            {t("Jina la kampeni")}
            <Input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2" />
          </Label>
          <Label>
            {t("Maelezo ya kampeni (hiari)")}
            <Textarea rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Lengo la kampeni")}
              <Select value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} className="mt-2">
                {OBJECTIVES.map((objective) => (
                  <option key={objective} value={objective}>
                    {t(objectiveLabels[objective])}
                  </option>
                ))}
              </Select>
            </Label>
            <Label>
              {t("Hali")}
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-2" disabled={!editingId}>
                {STATUSES.filter((status) => !editingId || status === form.status || ["DRAFT", "PAUSED", "COMPLETED", "ARCHIVED"].includes(status)).map((status) => (
                  <option key={status} value={status}>
                    {t(statusLabels[status])}
                  </option>
                ))}
              </Select>
            </Label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Label>
              {t("Bajeti (hiari)")}
              <Input type="number" min="0" step="1" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Tarehe ya kuanza")}
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Tarehe ya kumaliza")}
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="mt-2" />
            </Label>
          </div>
          <Label>
            {t("Walengwa (hiari)")}
            <Input maxLength={300} value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="mt-2" />
          </Label>
          <div>
            <p className="mb-2 block text-sm font-medium text-slate-200">{t("Majukwaa")}</p>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => togglePlatform(platform)}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-xs font-bold transition " +
                    (form.platforms.includes(platform)
                      ? "border-[#B6F36A]/50 bg-[#B6F36A]/10 text-[#C7F98D]"
                      : "border-white/10 text-slate-400 hover:bg-white/[.06]")
                  }
                >
                  {platformLabels[platform]}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" loading={busy}>
            {t("Hifadhi mabadiliko")}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
