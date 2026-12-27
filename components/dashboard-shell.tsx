"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  Search,
  Settings,
  Shield,
  Sparkles,
  Workflow,
  X,
  ArrowUpRight,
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const navGroups = [
    {
      label: "Muhtasari",
      items: [{ href: "/dashboard", label: "Muhtasari", icon: LayoutDashboard }],
    },
    {
      label: "Tengeneza",
      items: [
        { href: "/dashboard/ads", label: "AI Ad Studio", icon: Sparkles },
        { href: "/dashboard/images", label: "AI Image Studio", icon: ImagePlus },
        { href: "/dashboard/agent", label: "ADVORA Agent", icon: Bot },
        { href: "/dashboard/library", label: "Maktaba ya maudhui", icon: FolderOpen },
        { href: "/dashboard/media", label: "Maktaba ya picha", icon: Images },
      ],
    },
    {
      label: "Simamia",
      items: [
        { href: "/dashboard/brand", label: "Kituo cha brendi", icon: Building2 },
        { href: "/dashboard/products", label: "Bidhaa", icon: Package },
        { href: "/dashboard/campaigns", label: "Kampeni", icon: CalendarCheck },
        { href: "/dashboard/social", label: "Social Planner", icon: CalendarClock },
        { href: "/dashboard/automation", label: "Automation", icon: Workflow },
      ],
    },
    {
      label: "Ukuaji",
      items: [
        { href: "/dashboard/intelligence", label: "Ujasusi wa masoko", icon: Radar },
        { href: "/dashboard/analytics", label: "Uchambuzi", icon: BarChart3 },
      ],
    },
    {
      label: "Akaunti",
      items: [
        { href: "/dashboard/notifications", label: "Taarifa", icon: Bell, badge: unreadCount },
        { href: "/dashboard/billing", label: "Mipango na malipo", icon: CreditCard },
        { href: "/dashboard/settings", label: "Mipangilio", icon: Settings },
      ],
    },
  ];

  const allItems = useMemo(() => navGroups.flatMap((group) => group.items), [navGroups]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 6);
    return allItems.filter((item) => t(item.label).toLowerCase().includes(q) || item.label.toLowerCase().includes(q)).slice(0, 8);
  }, [query, allItems, t]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
        setTimeout(() => searchRef.current?.focus(), 30);
      }
      if (event.key === "Escape") setSearchOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(href: string) {
    setSearchOpen(false);
    setQuery("");
    setMobileOpen(false);
    router.push(href);
  }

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

  const isActive = (href: string) => (href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href));

  const searchPanel = (
    <div className="relative w-full max-w-md">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
        <Search className="h-4 w-4" aria-hidden="true" />
      </span>
      <input
        ref={searchRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && searchResults.length > 0) go(searchResults[0].href);
        }}
        placeholder={t("Tafuta ukurasa...")}
        aria-label={t("Panga kurasa kwa haraka")}
        className="w-full rounded-xl border border-white/10 bg-white/[.06] py-2.5 pl-10 pr-16 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:bg-white/[.08]"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/10 bg-white/[.06] px-1.5 py-0.5 text-[10px] font-bold text-slate-400">⌘K</kbd>
      {searchOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+.5rem)] z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#0B1526] shadow-2xl shadow-black/50">
          {searchResults.length === 0 ? (
            <p className="px-4 py-4 text-sm text-slate-500">{t("Hakuna matokeo")}</p>
          ) : (
            searchResults.map((item) => (
              <button
                key={item.href}
                type="button"
                onMouseDown={() => go(item.href)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-slate-300 transition hover:bg-white/[.06] hover:text-white"
              >
                <item.icon className={cn("h-4 w-4 shrink-0", isActive(item.href) ? "text-[#B6F36A]" : "text-slate-500")} aria-hidden="true" />
                <span className="flex-1">{t(item.label)}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );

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

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-600">{t(group.label)}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                      active ? "bg-white/[.08] text-white" : "text-slate-400 hover:bg-white/[.05] hover:text-white"
                    )}
                  >
                    {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#B6F36A]" aria-hidden="true" />}
                    <item.icon
                      className={cn("h-4.5 w-4.5 shrink-0 transition", active ? "text-[#B6F36A]" : "text-slate-500 group-hover:text-slate-300")}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{t(item.label)}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-[#B6F36A] px-2 py-0.5 text-[10px] font-extrabold text-[#101B25]">{item.badge}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl border border-[#B6F36A]/20 px-3.5 py-2.5 text-sm font-semibold transition",
              pathname.startsWith("/admin") ? "bg-[#B6F36A]/10 text-[#C7F98D]" : "text-[#C7F98D]/80 hover:bg-[#B6F36A]/10"
            )}
          >
            <Shield className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            {t("Msimamizi wa mfumo")}
          </Link>
        )}
      </nav>

      {activeWorkspace && (
        <div className="mx-3 mb-3 rounded-2xl border border-white/10 bg-gradient-to-br from-[#13233F] to-[#0B1526] p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#A9E9FF]">{t("Mpango wako")}</p>
          <p className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
            {activeWorkspace.plan}
          </p>
          <Link
            href="/dashboard/billing"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B6F36A] to-[#8BDDFB] px-3 py-2 text-xs font-extrabold text-[#101B25] transition hover:opacity-90"
          >
            {t("Boresha mpango")} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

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

        {/* Desktop top bar */}
        <header className="sticky top-0 z-30 hidden items-center gap-4 border-b border-white/[.08] bg-[#080E1B]/85 px-6 py-3 backdrop-blur-xl lg:flex">
          {activeWorkspace ? (
            <Link href="/dashboard/billing" className="flex shrink-0 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.04] px-3.5 py-2 transition hover:bg-white/[.07]">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[#B6F36A]/30 to-[#8BDDFB]/20 text-[11px] font-extrabold text-[#C7F98D]">
                {activeWorkspace.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[180px] truncate text-sm font-bold text-white">{activeWorkspace.name}</span>
              <Badge variant="info">{activeWorkspace.plan}</Badge>
            </Link>
          ) : (
            <span className="text-sm font-semibold text-slate-500">{t("Tengeneza workspace kuanza")}</span>
          )}

          <div className="mx-auto flex-1" />

          <div onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 150)}>
            {searchPanel}
          </div>

          <Link
            href="/dashboard/notifications"
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[.04] text-slate-300 transition hover:bg-white/[.08] hover:text-white"
            aria-label={t("Taarifa")}
          >
            <Bell className="h-4.5 w-4.5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#B6F36A] px-1 text-[10px] font-extrabold text-[#101B25]">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          <LanguageSwitcher />

          <Link
            href="/dashboard/settings"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-300/30 to-blue-300/20 text-sm font-extrabold text-cyan-100 ring-1 ring-white/10 transition hover:brightness-110"
            aria-label={t("Mipangilio")}
            title={user.name}
          >
            {user.name.slice(0, 1).toUpperCase()}
          </Link>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export { WORKSPACE_COOKIE };
