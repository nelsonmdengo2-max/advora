import Link from "next/link";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden bg-[#F5F8FD] px-5 text-center text-[#0B1526]">
      <div className="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-200/60 to-cyan-200/40 blur-[110px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 -left-28 h-80 w-80 rounded-full bg-gradient-to-tr from-lime-200/60 to-transparent blur-[110px]" aria-hidden="true" />
      <div className="relative">
        <Brand />
        <h1 className="advora-grad-text mt-8 text-6xl font-extrabold tracking-tight sm:text-7xl">404</h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-600">
          Ukurasa unaotafuta haupo. Tumia viungo hapa chini kuendelea.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[#B6F36A] px-5 py-3 text-sm font-extrabold text-[#111B25] shadow-lg shadow-lime-300/40 transition hover:bg-[#C8FF7C]"
          >
            Nyumbani
          </Link>
          <Link
            href="/sign-in"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
          >
            Ingia
          </Link>
        </div>
      </div>
    </main>
  );
}
