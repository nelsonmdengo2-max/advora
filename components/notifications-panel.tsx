"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export default function NotificationsPanel({ workspaceId }: { workspaceId: string | null }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/notifications");
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setItems(data.notifications || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function markAll() {
    try {
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read_all" }),
      });
      if (!response.ok) throw new Error(t("Imeshindikana kufanya mabadiliko."));
      toast.success(t("Taarifa zote zimesomwa."));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  async function markOne(id: string) {
    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", id }),
      });
      setItems((current) => current.map((item) => (item.id === id ? { ...item, readAt: new Date().toISOString() } : item)));
    } catch {
      /* non-blocking */
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Taarifa").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Taarifa zako")}</h1>
          <p className="mt-2 text-sm text-slate-400">{t("Taarifa mpya za mfumo, kampeni na malipo zitaonekana hapa.")}</p>
        </div>
        <Button variant="secondary" onClick={markAll}>
          <CheckCheck className="h-4 w-4" /> {t("Soma zote")}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-cyan-200" /> {t("Taarifa")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Hakuna taarifa bado.")}</p>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                onClick={() => !item.readAt && markOne(item.id)}
                className={cn(
                  "rounded-xl border border-white/[.07] bg-[#091222]/80 p-4",
                  !item.readAt && "cursor-pointer border-cyan-300/25 bg-cyan-300/[.05]"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white">{item.title}</p>
                  <span className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {item.body && <p className="mt-1.5 text-sm leading-6 text-slate-400">{item.body}</p>}
                {item.link && (
                  <a href={item.link} className="mt-2 inline-block text-xs font-bold text-cyan-200 hover:text-white">
                    {item.link}
                  </a>
                )}
                {!item.readAt && <span className="mt-2 inline-block rounded-full bg-[#B6F36A]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#C7F98D]">NEW</span>}
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
