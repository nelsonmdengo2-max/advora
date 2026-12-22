"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, ShieldBan, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { formatDate } from "@/lib/utils";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
  workspaces: number;
  sessions: number;
}

export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/users?q=${encodeURIComponent(q)}`);
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kupakia taarifa."));
      setUsers(data.users || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load("");
  }, [load]);

  async function mutate(id: string, body: Record<string, string>) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya mabadiliko."));
      toast.success(t("Mabadiliko yamehifadhiwa."));
      await load(query);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("Usimamizi wa watumiaji")}</h1>
        <p className="mt-2 text-sm text-slate-400">{t("Jumla:")} {users.length}</p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void load(query);
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Tafuta kwa jina au barua pepe…")} className="pl-10" />
      </form>

      <Card>
        <CardHeader>
          <CardTitle>{t("Watumiaji")}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-xl bg-white/[.06]" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">{t("Hakuna kumbukumbu bado.")}</p>
          ) : (
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 pr-4">{t("Jina kamili")}</th>
                  <th className="pb-3 pr-4">{t("Barua pepe")}</th>
                  <th className="pb-3 pr-4">{t("Mpango")}</th>
                  <th className="pb-3 pr-4">{t("Hali")}</th>
                  <th className="pb-3 pr-4">{t("Workspaces")}</th>
                  <th className="pb-3 pr-4">{t("Muda")}</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[.06]">
                {users.map((user) => (
                  <tr key={user.id} className="text-slate-300">
                    <td className="py-3 pr-4 font-semibold text-white">{user.name}</td>
                    <td className="py-3 pr-4">{user.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={user.role === "ADMIN" ? "lime" : "default"}>{user.role}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={user.status === "ACTIVE" ? "success" : "danger"}>
                        {user.status === "ACTIVE" ? "ACTIVE" : t("IMEFUNGWA")}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{user.workspaces}</td>
                    <td className="py-3 pr-4">{formatDate(user.createdAt)}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        {user.status === "ACTIVE" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === user.id}
                            onClick={() => mutate(user.id, { status: "SUSPENDED" })}
                          >
                            <ShieldBan className="h-3.5 w-3.5 text-red-300" /> {t("Funga akaunti")}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === user.id}
                            onClick={() => mutate(user.id, { status: "ACTIVE" })}
                          >
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" /> {t("Fungua akaunti")}
                          </Button>
                        )}
                        {user.role !== "ADMIN" ? (
                          <Button size="sm" variant="ghost" disabled={busyId === user.id} onClick={() => mutate(user.id, { role: "ADMIN" })}>
                            {t("ADMIN")}
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" disabled={busyId === user.id} onClick={() => mutate(user.id, { role: "USER" })}>
                            {t("Watumiaji")}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
