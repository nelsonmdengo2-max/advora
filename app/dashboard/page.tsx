import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SignOutButton from "@/components/sign-out-button";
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
    <main className="min-h-screen bg-[#080b14] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl justify-between">
          <Link href="/" className="font-black tracking-widest">ADVORA<span className="text-cyan-400">.</span></Link>
          <SignOutButton />
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-sm text-cyan-300">DASHIBODI</p>
        <h1 className="mt-2 text-3xl font-bold">Karibu, {session.user.name}</h1>
        <p className="mt-2 text-slate-400">Simamia shughuli za masoko ya biashara yako sehemu moja.</p>
        {membership ? (
          <>
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
              <p className="text-xs text-cyan-300">WORKSPACE YAKO</p>
              <h2 className="mt-2 text-2xl font-bold">{membership.workspace.name}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  ["Bidhaa", productCount],
                  ["Kampeni", campaignCount],
                  ["Mitandao iliyounganishwa", socialCount]
                ].map(([label, value]) => (
                  <article key={label} className="rounded-xl border border-white/10 bg-[#080d18] p-5">
                    <p className="text-sm text-slate-400">{label}</p>
                    <p className="mt-2 text-3xl font-bold text-cyan-300">{value}</p>
                  </article>
                ))}
              </div>
            </div>
            <AiAdStudio workspaceId={membership.workspace.id} />
            <WorkspaceTools workspaceId={membership.workspace.id} />
            <section className="mt-6 rounded-2xl border border-white/10 bg-[#101827] p-5 sm:p-6">
              <p className="text-xs font-bold tracking-[.18em] text-cyan-300">SOCIAL PUBLISHING</p>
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
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
            <h2 className="text-xl font-bold">Tengeneza workspace yako</h2>
            <form action="/api/workspace" method="post" className="mt-5 flex max-w-lg flex-col gap-3 sm:flex-row">
              <input name="name" required minLength={2} maxLength={80} placeholder="Jina la biashara" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080d18] p-3" />
              <button className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950">Unda workspace</button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
