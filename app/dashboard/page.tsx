import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "@/components/sign-out-button";
import { Brand } from "@/components/brand";
import AiAdStudio from "@/components/ai-ad-studio";
import WorkspaceTools from "@/components/workspace-tools";

export default async function Dashboard() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: session.user.id },
    include: { workspace: true },
    orderBy: { createdAt: "asc" }
  });

  const [productCount, campaignCount, socialCount] = membership
    ? await Promise.all([
        prisma.product.count({ where: { workspaceId: membership.workspaceId } }),
        prisma.campaign.count({ where: { workspaceId: membership.workspaceId } }),
        prisma.socialAccount.count({ where: { workspaceId: membership.workspaceId, status: "CONNECTED" } })
      ])
    : [0, 0, 0];

  return (
    <main className="min-h-screen bg-[#080E1B] text-white">
      <header className="border-b border-white/10 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Brand light />
          <div className="flex items-center gap-5"><span className="hidden text-sm text-slate-400 sm:inline">{session.user.email}</span><SignOutButton /></div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">DASHIBODI</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Karibu, {session.user.name}</h1>
        <p className="mt-2 text-slate-400">Simamia shughuli za masoko ya biashara yako sehemu moja.</p>
        {membership ? (
          <>
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#111B2D] p-6">
              <p className="text-xs font-bold tracking-wider text-[#A9E9FF]">WORKSPACE YAKO</p>
              <h2 className="mt-2 text-2xl font-bold">{membership.workspace.name}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  ["Bidhaa", productCount],
                  ["Kampeni", campaignCount],
                  ["Mitandao iliyounganishwa", socialCount]
                ].map(([label, value]) => (
                  <article key={label} className="rounded-xl border border-white/10 bg-[#091222] p-5">
                    <p className="text-sm text-slate-400">{label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#A9E9FF]">{value}</p>
                  </article>
                ))}
              </div>
            </div>
            <AiAdStudio workspaceId={membership.workspace.id} />
            <WorkspaceTools workspaceId={membership.workspace.id} />
            <section className="mt-6 rounded-2xl border border-white/10 bg-[#111B2D] p-5 sm:p-6">
              <p className="text-xs font-bold tracking-[.18em] text-[#A9E9FF]">SOCIAL PUBLISHING</p>
              <h2 className="mt-2 text-xl font-bold">Akaunti za mitandao ya kijamii</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Uunganishaji na uchapishaji wa moja kwa moja utahitaji ruhusa za OAuth na programu za Meta, TikTok, LinkedIn na majukwaa husika. Hatutaonyesha akaunti kuwa imeunganishwa wala kudai chapisho limechapishwa bila uthibitisho kutoka kwa jukwaa.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Facebook", "Instagram", "TikTok", "LinkedIn", "YouTube", "X"].map((platform) => (
                  <span key={platform} className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-300">{platform} · Haijaunganishwa</span>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-[#111B2D] p-6">
            <h2 className="text-xl font-bold">Karibu ADVORA — tengeneza workspace yako</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Akaunti yako imetengenezwa. Weka jina la biashara au timu yako ili tuanze.</p>
            <form action="/api/workspace" method="post" className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input name="name" required minLength={2} maxLength={80} placeholder="Jina la biashara" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#091222] p-3 outline-none focus:border-[#8BDDFB]/50" />
              <button className="rounded-xl bg-[#B6F36A] px-5 py-3 font-bold text-[#111B25]">Unda workspace</button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
