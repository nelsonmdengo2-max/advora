"use client";

import { useEffect, useState } from "react";

type Props = { workspaceId: string };
type Product = { id: string; name: string; description: string | null; createdAt: string };
type Campaign = { id: string; name: string; objective: string | null; status: string; _count?: { posts: number } };

export default function WorkspaceTools({ workspaceId }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [objective, setObjective] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const [p, c] = await Promise.all([
      fetch("/api/products?workspaceId=" + encodeURIComponent(workspaceId)),
      fetch("/api/campaigns?workspaceId=" + encodeURIComponent(workspaceId))
    ]);
    const pd = await p.json();
    const cd = await c.json();
    if (!p.ok || !c.ok) throw new Error(pd.error || cd.error || "Imeshindikana kupakia taarifa.");
    setProducts(pd.products || []);
    setCampaigns(cd.campaigns || []);
  }

  useEffect(() => { load().catch((e) => setError(e.message)); }, [workspaceId]);

  async function submit(kind: "products" | "campaigns") {
    setBusy(true); setError(""); setNotice("");
    try {
      const body = kind === "products"
        ? { workspaceId, name: productName, description: productDescription }
        : { workspaceId, name: campaignName, objective };
      const response = await fetch("/api/" + kind, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Imeshindikana kuhifadhi.");
      if (kind === "products") { setProductName(""); setProductDescription(""); }
      else { setCampaignName(""); setObjective(""); }
      await load();
      setNotice(kind === "products" ? "Bidhaa imehifadhiwa." : "Kampeni imeundwa.");
    } catch (e) { setError(e instanceof Error ? e.message : "Hitilafu imetokea."); }
    finally { setBusy(false); }
  }

  const input = "mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-cyan-300";
  return <section className="mt-6 grid gap-6 lg:grid-cols-2">
    <div className="rounded-2xl border border-white/10 bg-[#101827] p-5 sm:p-6">
      <p className="text-xs font-bold tracking-[.18em] text-cyan-300">PRODUCT LIBRARY</p>
      <h2 className="mt-2 text-xl font-bold">Bidhaa na huduma</h2>
      <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); submit("products"); }}>
        <input className={input} required minLength={2} maxLength={120} value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Jina la bidhaa au huduma" />
        <textarea className={input} rows={3} maxLength={2000} value={productDescription} onChange={(e) => setProductDescription(e.target.value)} placeholder="Maelezo ya bidhaa..." />
        <button disabled={busy} className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-50">Hifadhi bidhaa</button>
      </form>
      <div className="mt-5 space-y-2">
        {products.length ? products.map((p) => <article key={p.id} className="rounded-xl bg-[#080d18] p-3"><p className="font-semibold">{p.name}</p>{p.description && <p className="mt-1 text-sm text-slate-400">{p.description}</p>}</article>) : <p className="text-sm text-slate-500">Bado hujaongeza bidhaa.</p>}
      </div>
    </div>
    <div className="rounded-2xl border border-white/10 bg-[#101827] p-5 sm:p-6">
      <p className="text-xs font-bold tracking-[.18em] text-cyan-300">CAMPAIGN MANAGER</p>
      <h2 className="mt-2 text-xl font-bold">Kampeni za matangazo</h2>
      <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); submit("campaigns"); }}>
        <input className={input} required minLength={2} maxLength={120} value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Jina la kampeni" />
        <textarea className={input} rows={3} maxLength={500} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Lengo la kampeni (hiari)" />
        <button disabled={busy} className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-50">Unda kampeni</button>
      </form>
      <div className="mt-5 space-y-2">
        {campaigns.length ? campaigns.map((c) => <article key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#080d18] p-3"><div><p className="font-semibold">{c.name}</p><p className="mt-1 text-xs text-slate-500">{c.objective || "Hakuna lengo lililowekwa"}</p></div><span className="rounded-full border border-white/10 px-2 py-1 text-xs text-cyan-200">{c.status}</span></article>) : <p className="text-sm text-slate-500">Bado hujaanzisha kampeni.</p>}
      </div>
    </div>
    {(error || notice) && <p role="status" className={"lg:col-span-2 rounded-xl p-3 text-sm " + (error ? "bg-red-400/10 text-red-200" : "bg-emerald-400/10 text-emerald-200")}>{error || notice}</p>}
  </section>;
}
