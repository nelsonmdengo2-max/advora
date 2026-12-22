import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { getSessionUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  if (bundle.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-[#080E1B] text-white">
      <header className="sticky top-0 z-30 border-b border-[#B6F36A]/20 bg-[#0A1120]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Brand light />
            <span className="rounded-full border border-[#B6F36A]/30 bg-[#B6F36A]/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#C7F98D]">
              ADMIN
            </span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10">
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 pb-3 sm:px-8">
          {[
            { href: "/admin", label: "Muhtasari" },
            { href: "/admin/users", label: "Watumiaji" },
            { href: "/admin/messages", label: "Ujumbe wa mawasiliano" },
            { href: "/admin/audit", label: "Kumbukumbu za ukaguzi" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/[.06] hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
