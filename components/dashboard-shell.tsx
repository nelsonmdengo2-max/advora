"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  FolderOpen,
  ImagePlus,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Radar,
  Settings,
  Shield,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PlanTier } from "@prisma/client";

export interface ShellUser {
  name: string;
  email: string;
  role: string;
}

export interface ShellWorkspace {
  id: string;
  name: string;
  plan: PlanTier;
}

interface DashboardShellProps {
  user: ShellUser;
  workspaces: ShellWorkspace[];
  activeWorkspace: ShellWorkspace | null;
  unreadCount: number;
  children: React.ReactNode;
}

const WORKSPACE_COOKIE = "advora_ws";

function setWorkspaceCookie(id: string) {
  document.cookie = `${WORKSPACE_COOKIE}=${id}; path=/; max-age=2592000; samesite=lax`;
}

export function DashboardShell({ user, workspaces, activeWorkspace, unreadCount, children }: DashboardShellProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: "Muhtasari", icon: LayoutDashboard },
    { href: "/dashboard/brand", label: "Kituo cha brendi", icon: Building2 },
    { href: "/dashboard/products", label: "Bidhaa", icon: Package },
    { href: "/dashboard/ads", label: "AI Ad Studio", icon: Sparkles },
    { href: "/dashboard/images", label: "AI Image Studio", icon: ImagePlus },
    { href: "/dashboard/agent", label: "ADVORA Agent", icon: Bot },
    { href: "/dashboard/library", label: "Maktaba ya maudhui", icon: FolderOpen },
    { href: "/dashboard/media", label: "Maktaba ya picha", icon: Images },
    { href: "/dashboard/campaigns", label: "Kampeni", icon: CalendarCheck },
    { href: "/dashboard/social", label: "Social Planner", icon: CalendarClock },
    { href: "/dashboard/automation", label: "Automation", icon: Workflow },
    { href: "/dashboard/intelligence", label: "Ujasusi wa masoko", icon: Radar },
    { href: "/dashboard/analytics", label: "Uchambuzi", icon: BarChart3 },
    { href: "/dashboard/notifications", label: "Taarifa", icon: Bell, badge: unreadCount },
    { href: "/dashboard/billing", label: "Mipango na malipo", icon: CreditCard },
    { href: "/dashboard/settings", label: "Mipangilio", icon: Settings },
  ];

  async function signOut() {
    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!response.ok) throw new Error("logout failed");
      router.replace("/");
      router.refresh();
    } catch {
      toast.error(t("Hitilafu imetokea. Jaribu tena."));
    }
  }

  function switchWorkspace(id: string) {
    setWorkspaceCookie(id);
    router.refresh();
    setMobileOpen(false);
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Brand light />
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pb-3">
        <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {t("Workspace yako")}
        </label>
        {workspaces.length > 0 ? (
          <select
            value={activeWorkspace?.id ?? ""}
            onChange={(e) => switchWorkspace(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#080d18] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/60"
            aria-label={t("Badilisha workspace")}
          >
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name} · {workspace.plan}
              </option>
            ))}
          </select>
        ) : (
          <p className="rounded-xl border border-dashed border-white/15 px-3 py-2.5 text-xs text-slate-500">
            {t("Tengeneza workspace kuanza")}
          </p>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active ? "bg-white/[.09] text-white" : "text-slate-400 hover:bg-white/[.05] hover:text-white"
              )}
            >
              <item.icon className={cn("h-4.5 w-4.5 shrink-0", active ? "text-[#B6F36A]" : "text-slate-500")} aria-hidden="true" />
              <span className="flex-1">{t(item.label)}</span>
              {item.badge ? (
                <span className="rounded-full bg-[#B6F36A] px-2 py-0.5 text-[10px] font-extrabold text-[#101B25]">{item.badge}</span>
              ) : null}
            </Link>
          );
        })}
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "mt-2 flex items-center gap-3 rounded-xl border border-[#B6F36A]/20 px-3.5 py-2.5 text-sm font-semibold transition",
              pathname.startsWith("/admin") ? "bg-[#B6F36A]/10 text-[#C7F98D]" : "text-[#C7F98D]/80 hover:bg-[#B6F36A]/10"
            )}
          >
            <Shield className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            {t("Msimamizi wa mfumo")}
          </Link>
        )}
      </nav>

      <div className="border-t border-white/[.08] p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300/30 to-blue-300/20 text-sm font-extrabold text-cyan-100">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/[.06] hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t("Toka")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080E1B] text-white">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/[.08] bg-[#0A1120]/95 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-[#0A1120]">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-72">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/[.08] bg-[#080E1B]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Brand light compact />
          <div className="ml-auto flex items-center gap-2">
            {activeWorkspace && <Badge variant="info">{activeWorkspace.plan}</Badge>}
            <LanguageSwitcher />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export { WORKSPACE_COOKIE };
