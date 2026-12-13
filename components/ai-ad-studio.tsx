"use client";

import { useState } from "react";

type Props = { workspaceId: string };

type AdResult = {
  headline: string;
  caption: string;
  callToAction: string;
  hashtags: string[];
};

export default function AiAdStudio({ workspaceId }: Props) {
  const [form, setForm] = useState({
    productName: "",
    productDescription: "",
    audience: "",
    platform: "Facebook",
    language: "sw",
    tone: "persuasive",
    offer: ""
  });
  const [result, setResult] = useState<AdResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function generate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/ai/generate-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, workspaceId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Imeshindikana kutengeneza tangazo.");
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hitilafu imetokea. Jaribu tena.");
    } finally {
      setLoading(false);
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setError("Imeshindikana kunakili. Tafadhali nakili maandishi mwenyewe.");
    }
  }

  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="rounded-2xl border border-cyan-300/20 bg-[#101827] p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-bold tracking-[.2em] text-cyan-300">ADVORA AI STUDIO</p>
          <h2 className="mt-2 text-xl font-bold">Tengeneza tangazo kwa AI</h2>
          <p className="mt-1 text-sm text-slate-400">Jaza maelezo ya bidhaa, kisha AI itakuandalia tangazo linalofaa jukwaa lako.</p>
        </div>
        <form onSubmit={generate} className="space-y-4">
          <label className="block text-sm text-slate-300">Jina la bidhaa au huduma
            <input required minLength={2} maxLength={120} value={form.productName} onChange={(e) => update("productName", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-cyan-300" placeholder="Mfano: Prime Alcobond" />
          </label>
          <label className="block text-sm text-slate-300">Maelezo ya bidhaa
            <textarea required minLength={5} maxLength={1200} rows={4} value={form.productDescription} onChange={(e) => update("productDescription", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-cyan-300" placeholder="Eleza faida na sifa halisi za bidhaa..." />
          </label>
          <label className="block text-sm text-slate-300">Walengwa
            <input maxLength={300} value={form.audience} onChange={(e) => update("audience", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-cyan-300" placeholder="Mfano: Wamiliki wa majengo na mafundi" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">Jukwaa
              <select value={form.platform} onChange={(e) => update("platform", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white">
                {["Facebook", "Instagram", "TikTok", "LinkedIn", "WhatsApp", "X"].map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
            <label className="block text-sm text-slate-300">Lugha
              <select value={form.language} onChange={(e) => update("language", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white">
                <option value="sw">Kiswahili</option><option value="en">English</option>
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">Mtindo
              <select value={form.tone} onChange={(e) => update("tone", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white">
                <option value="persuasive">Ushawishi</option><option value="professional">Kitaalamu</option><option value="friendly">Kirafiki</option><option value="luxury">Premium</option><option value="playful">Changamfu</option>
              </select>
            </label>
            <label className="block text-sm text-slate-300">Ofa (hiari)
              <input maxLength={300} value={form.offer} onChange={(e) => update("offer", e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-cyan-300" placeholder="Mfano: Punguzo la msimu" />
            </label>
          </div>
          {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-wait disabled:opacity-60">
            {loading ? "AI inaandaa tangazo..." : "✦ Tengeneza tangazo"}
          </button>
        </form>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[#101827] p-5 sm:p-6">
        <p className="text-xs font-bold tracking-[.2em] text-cyan-300">MATOKEO</p>
        <h2 className="mt-2 text-xl font-bold">Tangazo lako</h2>
        {result ? <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-[#080d18] p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs text-slate-500">KICHWA</p><button onClick={() => copy(result.headline)} className="text-xs text-cyan-300">Nakili</button></div><p className="mt-2 font-bold">{result.headline}</p></div>
          <div className="rounded-xl bg-[#080d18] p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs text-slate-500">CAPTION</p><button onClick={() => copy(result.caption)} className="text-xs text-cyan-300">Nakili</button></div><p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-200">{result.caption}</p></div>
          <div className="rounded-xl bg-[#080d18] p-4"><p className="text-xs text-slate-500">WITO WA HATUA</p><p className="mt-2 font-semibold text-cyan-200">{result.callToAction}</p></div>
          <div className="rounded-xl bg-[#080d18] p-4"><p className="text-xs text-slate-500">HASHTAGS</p><p className="mt-2 text-sm text-cyan-200">{result.hashtags.join(" ")}</p></div>
          <button onClick={() => copy([result.headline, result.caption, result.callToAction, result.hashtags.join(" ")].join("\n\n"))} className="w-full rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold hover:bg-white/5">Nakili tangazo lote</button>
        </div> : <div className="mt-5 flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 px-6 text-center"><span className="text-4xl text-cyan-300">✦</span><p className="mt-4 font-semibold">Matangazo yako yataonekana hapa</p><p className="mt-2 max-w-xs text-sm text-slate-500">Jaza fomu na bonyeza “Tengeneza tangazo” ili kupata kichwa, caption na hashtags.</p></div>}
      </div>
    </section>
  );
}
