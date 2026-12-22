"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS_SW = [
  "Tengeneza mpango wa kampeni ya kukuza bidhaa zangu mpya",
  "Nipendekeze mada za machapisho ya wiki hii kwa Instagram",
  "Eleza jinsi ya kupanga bajeti ya matangazo kwa biashara ndogo",
  "Nitoa mawazo ya vichwa vya matangazo yenye mvuto",
];

export default function AgentChat({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/ai/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, messages: next.slice(-20) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("Hitilafu"));
      setMessages((prev) => [...prev, { role: "assistant", content: data.answer }]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu"));
      setMessages(next); // keep the user message visible even on failure
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="flex h-[64vh] flex-col">
        <CardHeader className="flex-row items-center gap-2 border-b border-slate-100">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-base">{t("ADVORA Agent")}</CardTitle>
            <p className="text-xs text-slate-500">{t("Msaidizi wako wa masoko anayejua data za workspace yako")}</p>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-4 overflow-y-auto py-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Sparkles className="h-7 w-7" />
              </span>
              <div>
                <p className="font-bold text-slate-800">{t("Uliza ADVORA Agent chochote kuhusu masoko yako")}</p>
                <p className="mt-1 text-sm text-slate-500">{t("Anajua bidhaa, kampeni na machapisho yako — majibu yako ya ukweli, si vilema.")}</p>
              </div>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-600 text-white">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "rounded-br-md bg-indigo-600 text-white"
                    : "rounded-bl-md bg-slate-100 text-slate-800 ring-1 ring-slate-200"
                }`}
              >
                {message.content}
              </div>
              {message.role === "user" && (
                <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-200 text-slate-600">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <span className="flex gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:0.3s]" />
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-end gap-2">
            <Textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={t("Andika ujumbe wako kwa ADVORA Agent...")}
              className="flex-1 resize-none"
            />
            <Button onClick={() => send()} disabled={busy || !input.trim()}>
              <Send className="h-4 w-4" /> {t("Tuma")}
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS_SW.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => send(suggestion)}
            disabled={busy}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
