"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

interface MediaItem {
  id: string;
  name: string;
  prompt: string | null;
  format: string | null;
  createdAt: string;
}

export default function MediaLibrary({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/media?workspaceId=${workspaceId}`);
      if (res.ok) setItems((await res.json()).media ?? []);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!window.confirm(t("Futa picha hii kabisa?"))) return;
    const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("Picha imefutwa."));
      setItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      toast.error(t("Hitilafu"));
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ImagePlus className="h-4 w-4 text-indigo-600" /> {t("Maktaba ya picha")} ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-slate-500">{t("Inapakia...")}</p>
        ) : items.length === 0 ? (
          <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {t("Maktaba bado ni tupu. Picha zinazotengenezwa kwenye AI Image Studio huhifadhiwa hapa moja kwa moja.")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <figure key={item.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-indigo-200 hover:shadow-md">
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  {/* Authenticated image endpoint; workspace members only. */}
                  <img
                    src={`/api/media/${item.id}`}
                    alt={item.prompt || item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <figcaption className="space-y-2 p-3">
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">{item.prompt || item.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {(item.format || "png").toUpperCase()} · {formatDate(item.createdAt)}
                  </p>
                  <div className="flex gap-2">
                    <a
                      href={`/api/media/${item.id}?download=1`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" /> {t("Pakua")}
                    </a>
                    <Button size="sm" variant="ghost" onClick={() => remove(item.id)}>
                      <Trash2 className="h-3.5 w-3.5" /> {t("Futa")}
                    </Button>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
