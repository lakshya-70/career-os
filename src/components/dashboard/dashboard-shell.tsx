"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  Route,
  Sparkles,
  Target,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/components/auth/auth-provider";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, initials } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/roadmap", label: "My Roadmap", icon: Route },
  { href: "/dashboard/skills", label: "Skill Gap", icon: Target },
  { href: "/dashboard/projects", label: "Projects", icon: FolderGit2 },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Dashboard", subtitle: "Your career plan at a glance" },
  "/dashboard/roadmap": { title: "My Roadmap", subtitle: "Week-by-week execution plan" },
  "/dashboard/skills": { title: "Skill Gap", subtitle: "Where you stand vs what the role needs" },
  "/dashboard/projects": { title: "Projects", subtitle: "Portfolio work that proves your skills" },
  "/dashboard/profile": { title: "Profile", subtitle: "Your background and learning preferences" },
};

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-brand-500/10 font-medium text-brand-300"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
            )}
          >
            <item.icon
              className={cn(
                "h-4 w-4 shrink-0 transition-colors",
                active ? "text-brand-400" : "text-slate-500 group-hover:text-slate-300",
              )}
            />
            <span>{item.label}</span>
            {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isDemo, signOut } = useAuth();
  const { workspace } = useWorkspace();
  const router = useRouter();
  const [signingOut, setSigningOut] = React.useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    router.replace("/login");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo href="/dashboard" />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">
          Workspace
        </p>
        <NavLinks onNavigate={onNavigate} />

        <div className="mt-6 rounded-xl border border-brand-500/15 bg-gradient-to-br from-brand-500/[0.08] to-transparent p-3.5">
          <div className="flex items-center gap-2 text-brand-300">
            <Sparkles className="h-3.5 w-3.5" />
            <p className="text-xs font-semibold">Target role</p>
          </div>
          <p className="mt-1.5 text-sm font-medium text-slate-100">
            {workspace.profile?.target_role || "Set in onboarding"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {workspace.profile
              ? `${workspace.profile.weekly_hours} hrs/week · ${workspace.profile.timeline_weeks} weeks`
              : "Complete onboarding to begin"}
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.06] p-3">
        {isDemo ? (
          <Badge variant="warning" className="mb-2 w-full justify-center py-1 text-[10px]">
            Demo mode · data stays local
          </Badge>
        ) : null}
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-ink-900">
            {initials(workspace.profile?.full_name || user?.name || user?.email || "U")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-200">
              {workspace.profile?.full_name || user?.name || "Learner"}
            </p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            className="h-8 w-8 shrink-0 text-slate-500 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, isDemo, signOut } = useAuth();
  const {
    workspace,
    loading: workspaceLoading,
    ready,
    error,
    refresh,
  } = useWorkspace();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [redirecting, setRedirecting] = React.useState(false);
  const [retrying, setRetrying] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setRedirecting(true);
      router.replace("/login");
      return;
    }
    if (ready && !error && !workspace.profile?.onboarding_complete) {
      setRedirecting(true);
      router.replace("/onboarding");
    }
  }, [authLoading, user, ready, error, workspace.profile, router]);

  async function handleRetry() {
    setRetrying(true);
    try {
      await refresh();
    } finally {
      setRetrying(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  if (authLoading || redirecting || (user && !ready)) {
    return (
      <div className="flex min-h-screen">
        <div className="hidden w-64 border-r border-white/[0.06] bg-ink-900/50 p-5 lg:block">
          <Skeleton className="h-9 w-36" />
          <div className="mt-10 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 sm:p-10">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-72" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-36 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-ink-900/70 p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-300">
            <X className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-white">
            Couldn&apos;t load your workspace
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">{error}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={handleRetry} disabled={retrying}>
              {retrying || workspaceLoading ? "Retrying…" : "Try again"}
            </Button>
            <Button variant="ghost" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const page = PAGE_TITLES[pathname] ?? { title: "Dashboard", subtitle: "" };

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] bg-ink-900/60 backdrop-blur lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-white/10 bg-ink-900 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-900/70 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-base font-semibold text-white sm:text-lg">
                {page.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">{page.subtitle}</p>
            </div>
            {isDemo ? (
              <Badge variant="warning" className="hidden sm:inline-flex">
                Demo mode
              </Badge>
            ) : null}
            <Badge variant="secondary" className="hidden items-center gap-1.5 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {workspace.profile?.target_role || "Learner"}
            </Badge>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-ink-900">
              {initials(workspace.profile?.full_name || user.name || user.email)}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
