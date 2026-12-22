"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Link2, Plus, RefreshCw, Send, Trash2, Unlink, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { formatDateTime } from "@/lib/utils";

export interface SocialAccount {
  id: string;
  platform: string;
  displayName: string | null;
  handle: string | null;
  status: string;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  platform: string;
  caption: string;
  hashtags: string | null;
  scheduledAt: string | null;
  publishedAt: string | null;
  status: string;
  errorMessage: string | null;
  attempts: number;
  socialAccount: { displayName: string | null; handle: string | null; status: string } | null;
  createdAt: string;
}

const PLATFORMS = ["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"];
const platformLabels: Record<string, string> = {
  FACEBOOK: "Facebook", INSTAGRAM: "Instagram", TIKTOK: "TikTok", YOUTUBE: "YouTube", LINKEDIN: "LinkedIn", X: "X", WHATSAPP: "WhatsApp",
};
const statusLabels: Record<string, string> = {
  QUEUED: "Imepangwa", PROCESSING: "Inashughulikiwa", PUBLISHED: "Imechapishwa", FAILED: "Imeshindikana", CANCELLED: "Imefutwa",
};
const statusVariants: Record<string, "default" | "success" | "warning" | "danger" | "info" | "lime"> = {
  QUEUED: "info", PROCESSING: "warning", PUBLISHED: "success", FAILED: "danger", CANCELLED: "default",
};

export default function SocialPlanner({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectOpen, setConnectOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({ platform: "FACEBOOK", displayName: "", handle: "", platformAccountId: "" });
  const [postForm, setPostForm] = useState({ platform: "FACEBOOK", socialAccountId: "", caption: "", hashtags: "", scheduledAt: "", publishNow: false });

  const load = useCallback(async () => {
    try {
      const [accountsRes, postsRes] = await Promise.all([
        fetch(`/api/social/accounts?workspaceId=${workspaceId}`),
        fetch(`/api/social/posts?workspaceId=${workspaceId}`),
      ]);
      if (accountsRes.ok) setAccounts((await accountsRes.json()).accounts ?? []);
      if (postsRes.ok) setPosts((await postsRes.json()).posts ?? []);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  // Worker: process due scheduled posts shortly after load, then every 60s.
  useEffect(() => {
    let stopped = false;
    const runWorker = async () => {
      if (stopped) return;
      try {
        const res = await fetch(`/api/social/worker?workspaceId=${workspaceId}`, { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          if (data.processed > 0) {
            toast.success(t("Worker imechapisha machapisho {published} kati ya {processed}.", { published: data.published, processed: data.processed }));
            load();
          }
        }
      } catch {
        /* worker errors are non-fatal for the UI */
      }
    };
    const timer = setInterval(runWorker, 60_000);
    const first = setTimeout(runWorker, 1_500);
    return () => {
      stopped = true;
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [workspaceId, t, load]);

  const connectAccount = async () => {
    if (!form.displayName.trim() || !form.handle.trim() || !form.platformAccountId.trim()) {
      toast.error(t("Jaza jina, handle na ID ya akaunti."));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/social/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      toast.success(t("Akaunti imeunganishwa (sandbox — hakuna token halisi)."));
      setConnectOpen(false);
      setForm({ platform: "FACEBOOK", displayName: "", handle: "", platformAccountId: "" });
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    } finally {
      setBusy(false);
    }
  };

  const disconnectAccount = async (id: string) => {
    if (!window.confirm(t("Kata uunganisho wa akaunti hii?"))) return;
    const res = await fetch(`/api/social/accounts/${id}?workspaceId=${workspaceId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("Akaunti imekatishwa."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const createPost = async () => {
    if (!postForm.caption.trim()) {
      toast.error(t("Andika caption ya post."));
      return;
    }
    setBusy(true);
    try {
      const scheduledAt = postForm.scheduledAt ? new Date(postForm.scheduledAt).toISOString() : null;
      const res = await fetch("/api/social/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceId,
          platform: postForm.platform,
          caption: postForm.caption,
          hashtags: postForm.hashtags,
          socialAccountId: postForm.socialAccountId || null,
          scheduledAt: postForm.publishNow ? null : scheduledAt,
          publishNow: postForm.publishNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      toast.success(postForm.publishNow ? t("Post imeundwa — bonyeza 'Chapisha sasa' ili kuendelea.") : t("Post imepangwa kwenye planner."));
      setCreateOpen(false);
      setPostForm({ platform: "FACEBOOK", socialAccountId: "", caption: "", hashtags: "", scheduledAt: "", publishNow: false });
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    } finally {
      setBusy(false);
    }
  };

  const publishPost = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/social/posts/${id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, action: "PUBLISH_NOW" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Hitilafu");
      if (data.post?.status === "PUBLISHED") {
        toast.success(t("Imechapishwa (sandbox — posting halisi inahitaji OAuth)."));
      } else {
        toast.warning(data.post?.errorMessage || t("Uchapishaji umeshindikana."));
      }
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
    } finally {
      setBusy(false);
    }
  };

  const cancelPost = async (id: string) => {
    const res = await fetch(`/api/social/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId, cancel: true }),
    });
    if (res.ok) {
      toast.success(t("Post imefutwa."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const retryPost = async (id: string) => {
    const res = await fetch(`/api/social/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId }),
    });
    if (res.ok) {
      toast.success(t("Post imerudishwa kwenye foleni."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const deletePost = async (id: string) => {
    if (!window.confirm(t("Futa post hii kabisa?"))) return;
    const res = await fetch(`/api/social/posts/${id}?workspaceId=${workspaceId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("Post imefutwa kabisa."));
      load();
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  const upcoming = posts.filter((p) => p.status === "QUEUED" || p.status === "PROCESSING");
  const published = posts.filter((p) => p.status === "PUBLISHED");
  const problem = posts.filter((p) => p.status === "FAILED" || p.status === "CANCELLED");

  const renderPost = (post: SocialPost) => (
    <div key={post.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant={statusVariants[post.status] ?? "default"}>{t(statusLabels[post.status] ?? post.status)}</Badge>
          <span className="text-sm font-bold text-slate-800">{platformLabels[post.platform] ?? post.platform}</span>
          {post.socialAccount && <span className="text-xs text-slate-500">@{post.socialAccount.handle}</span>}
        </div>
        <span className="text-xs text-slate-500">
          {post.publishedAt ? t("Illichapishwa {date}", { date: formatDateTime(post.publishedAt) }) : post.scheduledAt ? t("Imepangwa {date}", { date: formatDateTime(post.scheduledAt) }) : formatDateTime(post.createdAt)}
        </span>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{post.caption}</p>
      {post.hashtags && <p className="text-xs font-semibold text-indigo-600">{post.hashtags}</p>}
      {post.errorMessage && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-100">{post.errorMessage}</p>}
      {post.status !== "PUBLISHED" && post.status !== "CANCELLED" && post.status !== "PROCESSING" && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => publishPost(post.id)} disabled={busy}>
            <Send className="h-3.5 w-3.5" /> {t("Chapisha sasa")}
          </Button>
          {post.status === "FAILED" && (
            <Button size="sm" variant="outline" onClick={() => retryPost(post.id)}>
              <RefreshCw className="h-3.5 w-3.5" /> {t("Jaribu tena")}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => cancelPost(post.id)}>
            <XCircle className="h-3.5 w-3.5" /> {t("Futa mpango")}
          </Button>
        </div>
      )}
      <div className="flex justify-end">
        <Button size="sm" variant="ghost" onClick={() => deletePost(post.id)}>
          <Trash2 className="h-3.5 w-3.5" /> {t("Futa kabisa")}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Link2 className="h-4 w-4 text-indigo-600" /> {t("Akaunti za social")} ({accounts.length})
          </CardTitle>
          <Button size="sm" onClick={() => setConnectOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> {t("Unganisha akaunti")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {accounts.length === 0 && (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {t("Hakuna akaunti zilizounganishwa. Unganisha akaunti ya kwanza ili kuanza kupanga machapisho.")}
            </p>
          )}
          {accounts.map((account) => (
            <div key={account.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {platformLabels[account.platform] ?? account.platform} — {account.displayName}
                </p>
                <p className="text-xs text-slate-500">@{account.handle}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={account.status === "CONNECTED" ? "success" : "warning"}>{account.status === "CONNECTED" ? t("Imeunganishwa") : account.status}</Badge>
                <Button size="sm" variant="outline" onClick={() => disconnectAccount(account.id)}>
                  <Unlink className="h-3.5 w-3.5" /> {t("Kata uunganisho")}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="h-4 w-4 text-indigo-600" /> {t("Machapisho yajayo")} ({upcoming.length})
          </CardTitle>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> {t("Panga post mpya")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-slate-500">{t("Inapakia...")}</p>
          ) : upcoming.length === 0 ? (
            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">{t("Hakuna machapisho yajayo. Panga post yako ya kwanza.")}</p>
          ) : (
            upcoming.map(renderPost)
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-emerald-700">{t("Imechapishwa")} ({published.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {published.length === 0 ? (
            <p className="text-sm text-slate-500">{t("Bado hakuna machapisho.")}</p>
          ) : (
            published.map(renderPost)
          )}
        </CardContent>
      </Card>

      {problem.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-rose-700">{t("Zilizoshindikana / zilizofutwa")} ({problem.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">{problem.map(renderPost)}</CardContent>
        </Card>
      )}

      <Dialog open={connectOpen} onClose={() => setConnectOpen(false)} title={t("Unganisha akaunti ya social")}>
        <div className="space-y-4">
          <p className="rounded-lg bg-indigo-50 px-4 py-3 text-xs leading-relaxed text-indigo-800">
            {t("Sandbox: akaunti huunganishwa bila OAuth halisi kwa sasa. Uchapishaji wa LIVE utawaka baada ya kuidhinishwa kwa apps za majukwaa.")}
          </p>
          <div>
            <Label htmlFor="wa-platform">{t("Jukwaa")}</Label>
            <Select id="wa-platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{platformLabels[p]}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="wa-name">{t("Jina la akaunti")}</Label>
            <Input id="wa-name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} placeholder="ADVORA Official" />
          </div>
          <div>
            <Label htmlFor="wa-handle">{t("Handle")}</Label>
            <Input id="wa-handle" value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} placeholder="@advora" />
          </div>
          <div>
            <Label htmlFor="wa-id">{t("ID ya ukurasa / akaunti")}</Label>
            <Input id="wa-id" value={form.platformAccountId} onChange={(e) => setForm({ ...form, platformAccountId: e.target.value })} placeholder="1234567890" />
          </div>
          <Button onClick={connectAccount} disabled={busy} className="w-full">
            {t("Unganisha")}
          </Button>
        </div>
      </Dialog>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title={t("Panga post mpya")}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="np-platform">{t("Jukwaa")}</Label>
              <Select id="np-platform" value={postForm.platform} onChange={(e) => setPostForm({ ...postForm, platform: e.target.value })}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{platformLabels[p]}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="np-account">{t("Akaunti (hiari)")}</Label>
              <Select id="np-account" value={postForm.socialAccountId} onChange={(e) => setPostForm({ ...postForm, socialAccountId: e.target.value })}>
                <option value="">{t("Bila akaunti")}</option>
                {accounts.filter((a) => a.platform === postForm.platform).map((a) => (
                  <option key={a.id} value={a.id}>{a.displayName} (@{a.handle})</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="np-caption">{t("Caption")}</Label>
            <Textarea id="np-caption" rows={5} value={postForm.caption} onChange={(e) => setPostForm({ ...postForm, caption: e.target.value })} placeholder={t("Andika maudhui ya post yako hapa...")} />
          </div>
          <div>
            <Label htmlFor="np-hashtags">{t("Hashtags")}</Label>
            <Input id="np-hashtags" value={postForm.hashtags} onChange={(e) => setPostForm({ ...postForm, hashtags: e.target.value })} placeholder="#Biashara #Tanzania" />
          </div>
          {!postForm.publishNow && (
            <div>
              <Label htmlFor="np-when">{t("Muda wa kuchapishwa")}</Label>
              <Input id="np-when" type="datetime-local" value={postForm.scheduledAt} onChange={(e) => setPostForm({ ...postForm, scheduledAt: e.target.value })} />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={postForm.publishNow} onChange={(e) => setPostForm({ ...postForm, publishNow: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
            {t("Iache chapishwa mara moja baada ya kuhifadhi")}
          </label>
          <Button onClick={createPost} disabled={busy} className="w-full">
            {postForm.publishNow ? t("Hifadhi na uandae kuchapisha") : t("Hifadhi kwenye planner")}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
