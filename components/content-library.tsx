"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, FolderOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate, truncate } from "@/lib/utils";

interface LibraryItem {
  id: string;
  kind: string;
  title: string | null;
  platform: string | null;
  language: string;
  tone: string | null;
  productName: string | null;
  payload: { headline?: string; caption?: string; callToAction?: string; hashtags?: string[] };
  createdAt: string;
}

const KIND_TABS = [
  { key: "all", label: "Kila kitu" },
  { key: "AD_COPY", label: "Matangazo" },
  { key: "HEADLINE", label: "Vichwa" },
  { key: "CAPTION", label: "Makaptioni" },
  { key: "DESCRIPTION", label: "Maelezo" },
  { key: "SLOGAN", label: "Maneno ya msingi" },
];

const kindLabels: Record<string, string> = {
  AD_COPY: "Matangazo",
  HEADLINE: "Vichwa",
  CAPTION: "Makaptioni",
  DESCRIPTION: "Maelezo",
  SLOGAN: "Maneno ya msingi",
  SALES_COPY: "Matangazo",
  IMAGE: "Picha",
};

function itemText(item: LibraryItem) {
  return [item.payload.headline, item.payload.caption, item.payload.callToAction, (item.payload.hashtags || []).join(" ")]
    .filter(Boolean)
    .join("\n\n");
}

export default function ContentLibrary({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState("all");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`/api/library?workspaceId=${encodeURIComponent(workspaceId)}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setItems(data.items || []);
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

  const filtered = useMemo(() => (kind === "all" ? items : items.filter((item) => item.kind === kind)), [items, kind]);

  async function copy(item: LibraryItem) {
    try {
      await navigator.clipboard.writeText(itemText(item));
      toast.success(t("Nakili"));
    } catch {
      toast.error(t("Imeshindikana kunakili. Tafadhali nakili mwenyewe."));
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t("Ufute maudhui haya?"))) return;
    try {
      const response = await fetch(`/api/library/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error(t("Imeshindikana kufuta."));
      toast.success(t("Taarifa imefutwa."));
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Maktaba ya maudhui").toUpperCase()}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Maktaba ya maudhui")}</h1>
        <p className="mt-2 text-sm text-slate-400">
          {t("Kila kitu ulichotengeneza kimehifadhiwa hapa — tangazo, vichwa, captions na picha.")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {KIND_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setKind(tab.key)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-bold transition",
              kind === tab.key
                ? "border-[#B6F36A]/50 bg-[#B6F36A]/10 text-[#C7F98D]"
                : "border-white/10 text-slate-400 hover:bg-white/[.06]"
            )}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-cyan-200" /> {t("Maktaba ya maudhui")}
            <Badge>{filtered.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Hakuna maudhui bado.")}</p>
          ) : (
            filtered.map((item) => (
              <article key={item.id} className="rounded-xl border border-white/[.07] bg-[#080d18] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="info">{t(kindLabels[item.kind] ?? item.kind)}</Badge>
                      {item.platform && <Badge>{item.platform}</Badge>}
                      {item.language && <Badge>{item.language === "sw" ? "SW" : "EN"}</Badge>}
                      {item.productName && (
                        <span className="text-xs text-slate-500">
                          {t("Bidhaa:")} {item.productName}
                        </span>
                      )}
                    </div>
                    {item.payload.headline && <p className="mt-2 font-bold text-white">{item.payload.headline}</p>}
                    {item.payload.caption && <p className="mt-1 text-sm leading-6 text-slate-400">{truncate(item.payload.caption, 220)}</p>}
                    {item.payload.callToAction && <p className="mt-1.5 text-xs font-semibold text-cyan-200">{item.payload.callToAction}</p>}
                    {item.payload.hashtags && item.payload.hashtags.length > 0 && (
                      <p className="mt-1 text-xs text-cyan-300">{item.payload.hashtags.join(" ")}</p>
                    )}
                    <p className="mt-2 text-xs text-slate-600">
                      {t("Imetengenezwa")}: {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => copy(item)}>
                      <Copy className="h-3.5 w-3.5" /> {t("Nakili")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(item.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-300" /> {t("Futa")}
                    </Button>
                  </div>
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
