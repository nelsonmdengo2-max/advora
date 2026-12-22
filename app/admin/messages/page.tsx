"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, MailOpen } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  handled: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/messages");
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setMessages(data.messages || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function markHandled(id: string, handled: boolean) {
    try {
      const response = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, handled }),
      });
      if (!response.ok) throw new Error(t("Imeshindikana kufanya mabadiliko."));
      setMessages((current) => current.map((message) => (message.id === id ? { ...message, handled } : message)));
      toast.success(t("Mabadiliko yamehifadhiwa."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("Ujumbe wa mawasiliano")}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t("Ujumbe wa mawasiliano")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-20 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Hakuna ujumbe bado.")}</p>
          ) : (
            messages.map((message) => (
              <article
                key={message.id}
                className={`rounded-xl border p-4 ${message.handled ? "border-white/[.07] bg-[#091222]/80" : "border-cyan-300/25 bg-cyan-300/[.04]"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{message.name}</p>
                    <p className="text-xs text-slate-500">
                      {message.email}
                      {message.phone ? ` · ${message.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={message.handled ? "success" : "warning"}>
                      {message.handled ? t("Imefanikiwa") : "NEW"}
                    </Badge>
                    <span className="text-xs text-slate-500">{formatDate(message.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{message.message}</p>
                <div className="mt-3 flex gap-2">
                  <a href={`mailto:${message.email}`}>
                    <Button size="sm" variant="outline">
                      <MailOpen className="h-3.5 w-3.5" /> {t("Barua pepe")}
                    </Button>
                  </a>
                  {!message.handled && (
                    <Button size="sm" variant="ghost" onClick={() => markHandled(message.id, true)}>
                      <Check className="h-3.5 w-3.5 text-emerald-300" /> {t("Imefanikiwa")}
                    </Button>
                  )}
                </div>
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
