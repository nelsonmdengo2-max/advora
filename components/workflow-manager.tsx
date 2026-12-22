"use client";

import { useEffect, useState } from "react";
import { Bot, Play, Plus, Power, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatDate } from "@/lib/utils";

interface WorkflowAction {
  type: "GENERATE_AD_COPY" | "CREATE_SOCIAL_POST" | "CREATE_NOTIFICATION";
  productId?: string;
  socialAccountId?: string;
  caption?: string;
  platform?: string;
  message?: string;
}

interface WorkflowRunRow {
  id: string;
  status: string;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
  output: { steps?: { type: string; result: string }[] } | null;
}

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger: string;
  actions: WorkflowAction[];
  enabled: boolean;
  runs: number;
  lastRunAt: string | null;
  runsList: WorkflowRunRow[];
  createdAt: string;
}

interface ProductOption {
  id: string;
  name: string;
}

interface AccountOption {
  id: string;
  platform: string;
  displayName: string | null;
  handle: string | null;
}

const ACTION_LABELS: Record<string, string> = {
  GENERATE_AD_COPY: "AI: Tengeneza tangazo la bidhaa",
  CREATE_SOCIAL_POST: "Panga machapisho ya mitandao",
  CREATE_NOTIFICATION: "Tuma taarifa kwa timu",
};

const TRIGGERS = ["MANUAL", "DAILY", "WEEKLY", "MONTHLY"];

export default function WorkflowManager({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    trigger: "MANUAL",
    actions: [] as WorkflowAction[],
  });

  async function load() {
    setLoading(true);
    try {
      const [wfRes, prRes, accRes] = await Promise.all([
        fetch(`/api/workflows?workspaceId=${encodeURIComponent(workspaceId)}`),
        fetch(`/api/products?workspaceId=${encodeURIComponent(workspaceId)}`),
        fetch(`/api/social/accounts?workspaceId=${encodeURIComponent(workspaceId)}`),
      ]);
      const wfData = await wfRes.json().catch(() => null);
      if (!wfRes.ok) throw new Error(wfData?.error || t("Imeshindikana kupakia taarifa."));
      setWorkflows(wfData.workflows || []);
      const prData = await prRes.json().catch(() => null);
      setProducts(Array.isArray(prData?.products) ? prData.products : []);
      const accData = await accRes.json().catch(() => null);
      setAccounts(
        Array.isArray(accData?.accounts)
          ? accData.accounts.filter((a: { status?: string }) => a.status === "CONNECTED")
          : []
      );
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
    setForm({ name: "", description: "", trigger: "MANUAL", actions: [] });
    setDialogOpen(true);
  }

  function openEdit(workflow: Workflow) {
    setEditingId(workflow.id);
    setForm({
      name: workflow.name,
      description: workflow.description || "",
      trigger: workflow.trigger,
      actions: workflow.actions,
    });
    setDialogOpen(true);
  }

  function addAction(type: WorkflowAction["type"]) {
    if (form.actions.length >= 5) return;
    const action: WorkflowAction = { type };
    if (type === "GENERATE_AD_COPY" && products.length > 0) action.productId = products[0].id;
    if (type === "CREATE_SOCIAL_POST" && accounts.length > 0) action.socialAccountId = accounts[0].id;
    setForm((current) => ({ ...current, actions: [...current.actions, action] }));
  }

  function updateAction(index: number, patch: Partial<WorkflowAction>) {
    setForm((current) => ({
      ...current,
      actions: current.actions.map((action, i) => (i === index ? { ...action, ...patch } : action)),
    }));
  }

  function removeAction(index: number) {
    setForm((current) => ({ ...current, actions: current.actions.filter((_, i) => i !== index) }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.actions.length === 0) {
      toast.error(t("Ongeza angalau hatua moja ya workflow."));
      return;
    }
    setBusy(true);
    try {
      const body = {
        workspaceId,
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        trigger: form.trigger,
        actions: form.actions,
      };
      const response = await fetch(editingId ? `/api/workflows/${encodeURIComponent(editingId)}` : "/api/workflows", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(editingId ? t("Mabadiliko yamehifadhiwa.") : t("Workflow imeundwa."));
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  async function run(id: string) {
    setRunningId(id);
    try {
      const response = await fetch(`/api/workflows/${encodeURIComponent(id)}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuendesha."));
      toast.success(t("Workflow imekamilika. Angalia matokeo chini."));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setRunningId(null);
    }
  }

  async function toggleEnabled(workflow: Workflow) {
    try {
      const response = await fetch(`/api/workflows/${encodeURIComponent(workflow.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, enabled: !workflow.enabled }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya."));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute workflow hii na historia yake?"))) return;
    try {
      const response = await fetch(`/api/workflows/${encodeURIComponent(id)}`, {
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
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("AUTOMATION").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Automation workflows")}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {t("Chora hatua zinazojirudia: AI itengeneze tangazo, pange machapisho, na taarifu timu — kila kitu hufanyika kweli.")}
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> {t("Unda workflow")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-cyan-200" /> {t("Workflows")}
            <Badge>{workflows.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, index) => (
                <div key={index} className="h-28 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : workflows.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              {t("Bado hujaunda workflow. Unda workflow yako ya kwanza ku Automate masoko yako.")}
            </p>
          ) : (
            workflows.map((workflow) => (
              <article key={workflow.id} className="rounded-xl border border-white/[.07] bg-[#080d18] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-white">{workflow.name}</h3>
                      <Badge variant={workflow.enabled ? "success" : "default"}>
                        {workflow.enabled ? t("Inatumika") : t("Imezimwa")}
                      </Badge>
                      <Badge variant="info">{workflow.trigger}</Badge>
                    </div>
                    {workflow.description && (
                      <p className="mt-1.5 text-sm leading-6 text-slate-400">{workflow.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {workflow.actions.map((action, index) => (
                        <Badge key={index}>{t(ACTION_LABELS[action.type])}</Badge>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                      <span>
                        <span className="text-slate-400">{t("Runs")}: </span>
                        {workflow.runs}
                      </span>
                      {workflow.lastRunAt && (
                        <span>
                          <span className="text-slate-400">{t("Mara ya mwisho")}: </span>
                          {formatDate(workflow.lastRunAt)}
                        </span>
                      )}
                    </div>
                    {workflow.runsList.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-white/[.06] pt-3">
                        {workflow.runsList.map((run) => (
                          <div key={run.id} className="flex flex-wrap items-center gap-2 text-xs">
                            <Badge variant={run.status === "SUCCESS" ? "success" : run.status === "FAILED" ? "danger" : "info"}>
                              {run.status}
                            </Badge>
                            <span className="text-slate-500">{formatDate(run.startedAt)}</span>
                            {run.error && <span className="text-red-300">{run.error}</span>}
                            {run.output?.steps?.map((step, index) => (
                              <span key={index} className="text-slate-400">
                                · {step.result}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-2">
                    <Button size="sm" loading={runningId === workflow.id} disabled={!workflow.enabled} onClick={() => run(workflow.id)}>
                      <Play className="h-3.5 w-3.5" /> {t("Endesha sasa")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => toggleEnabled(workflow)}>
                      <Power className="h-3.5 w-3.5" /> {workflow.enabled ? t("Zima") : t("Washa")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => openEdit(workflow)}>
                      {t("Hariri")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(workflow.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-300" /> {t("Futa")}
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editingId ? t("Hariri workflow") : t("Unda workflow")}>
        <form onSubmit={submit} className="space-y-4">
          <Label>
            {t("Jina la workflow")}
            <Input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2" />
          </Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Label>
              {t("Maelezo (hiari)")}
              <Input maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2" />
            </Label>
            <Label>
              {t("Ratiba ya kuendesha")}
              <Select value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })} className="mt-2">
                {TRIGGERS.map((trigger) => (
                  <option key={trigger} value={trigger}>
                    {trigger === "MANUAL" ? t("Kwa mikono") : trigger === "DAILY" ? t("Kila siku") : trigger === "WEEKLY" ? t("Kila wiki") : t("Kila mwezi")}
                  </option>
                ))}
              </Select>
            </Label>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="block text-sm font-medium text-slate-200">{t("Hatua ({count}/5)", { count: form.actions.length })}</p>
              {form.actions.length < 5 && (
                <div className="flex gap-1.5">
                  <Button type="button" size="sm" variant="outline" onClick={() => addAction("GENERATE_AD_COPY")}>
                    <Plus className="h-3 w-3" /> {t("AI tangazo")}
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addAction("CREATE_SOCIAL_POST")}>
                    <Plus className="h-3 w-3" /> {t("Post")}
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addAction("CREATE_NOTIFICATION")}>
                    <Plus className="h-3 w-3" /> {t("Taarifa")}
                  </Button>
                </div>
              )}
            </div>
            {form.actions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 px-3 py-3 text-xs text-slate-500">
                {t("Ongeza angalau hatua moja. Kila hatua hufanyika kweli ukiendesha workflow.")}
              </p>
            ) : (
              <div className="space-y-3">
                {form.actions.map((action, index) => (
                  <div key={index} className="rounded-xl border border-white/10 bg-[#080d18] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="info">
                        {index + 1}. {t(ACTION_LABELS[action.type])}
                      </Badge>
                      <button type="button" onClick={() => removeAction(index)} className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-white" aria-label={t("Ondoa hatua")}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {action.type === "GENERATE_AD_COPY" && (
                      <Label className="mt-3">
                        {t("Bidhaa")}
                        <Select value={action.productId ?? ""} onChange={(e) => updateAction(index, { productId: e.target.value || undefined })} className="mt-2">
                          {products.length === 0 ? (
                            <option value="">{t("Hakuna bidhaa — itatumia ya kwanza inapopatikana")}</option>
                          ) : (
                            products.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name}
                              </option>
                            ))
                          )}
                        </Select>
                      </Label>
                    )}
                    {action.type === "CREATE_SOCIAL_POST" && (
                      <div className="mt-3 space-y-3">
                        <Label>
                          {t("Akaunti ya mitandao")}
                          <Select
                            value={action.socialAccountId ?? ""}
                            onChange={(e) => updateAction(index, { socialAccountId: e.target.value || undefined })}
                            className="mt-2"
                          >
                            {accounts.length === 0 ? (
                              <option value="">{t("Hakuna akaunti — machapisho yatahifadhiwa QUEUED")}</option>
                            ) : (
                              accounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                  {account.platform} · {account.handle || account.displayName || account.id}
                                </option>
                              ))
                            )}
                          </Select>
                        </Label>
                        <Label>
                          {t("Caption (hiari — AI itatengeneza kama tupu)")}
                          <Textarea rows={2} maxLength={4000} value={action.caption ?? ""} onChange={(e) => updateAction(index, { caption: e.target.value || undefined })} className="mt-2" />
                        </Label>
                      </div>
                    )}
                    {action.type === "CREATE_NOTIFICATION" && (
                      <Label className="mt-3">
                        {t("Ujumbe kwa timu")}
                        <Input maxLength={500} value={action.message ?? ""} onChange={(e) => updateAction(index, { message: e.target.value || undefined })} className="mt-2" />
                      </Label>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full" loading={busy}>
            {t("Hifadhi mabadiliko")}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
