"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  ClipboardList,
  Crown,
  FileText,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  Swords,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Avatar, Button } from "@/components/ui";
import { signOut } from "@/app/login/actions";
import type { Database } from "@/lib/supabase/types";

type AdminRole = Database["public"]["Enums"]["admin_role"];

interface AdminShellProps {
  profile: { display_name: string; role: AdminRole };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Members",
    href: "/admin/members",
    icon: Users,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Leaders",
    href: "/admin/leaders",
    icon: Crown,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Achievements",
    href: "/admin/achievements",
    icon: Award,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Tournaments",
    href: "/admin/tournaments",
    icon: Swords,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Media",
    href: "/admin/media",
    icon: ImageIcon,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "News",
    href: "/admin/news",
    icon: FileText,
    roles: ["editor", "admin", "super_admin"],
  },
  {
    label: "Applications",
    href: "/admin/applications",
    icon: ClipboardList,
    roles: ["admin", "super_admin"],
  },
  {
    label: "Site",
    href: "/admin/site",
    icon: Settings,
    roles: ["admin", "super_admin"],
  },
  {
    label: "Audit",
    href: "/admin/audit",
    icon: ShieldCheck,
    roles: ["admin", "super_admin"],
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: UserCog,
    roles: ["super_admin"],
  },
] as const;

function isAllowed(role: AdminRole, roles: readonly string[]) {
  return roles.includes(role);
}

function formatRole(role: AdminRole) {
  return role.replaceAll("_", " ");
}

function AdminSidebarNav({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin navigation" className="space-y-1">
      {NAV_ITEMS.filter((item) => isAllowed(role, item.roles)).map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              active
                ? "bg-surface-3 text-white"
                : "text-silver hover:bg-surface-2 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

const MOBILE_PRIMARY_HREFS = new Set([
  "/admin",
  "/admin/members",
  "/admin/leaders",
  "/admin/news",
  "/admin/applications",
]);

function AdminMobileNav({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);

  const allowedItems = NAV_ITEMS.filter((item) => isAllowed(role, item.roles));
  const primaryItems = allowedItems
    .filter((item) => MOBILE_PRIMARY_HREFS.has(item.href))
    .slice(0, 5);
  const overflowItems = allowedItems.filter(
    (item) => !primaryItems.some((primary) => primary.href === item.href),
  );

  const hasMore = overflowItems.length > 0;
  const moreActive = overflowItems.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return (
    <div className="relative">
      {moreOpen && hasMore && (
        <div
          role="dialog"
          aria-label="More admin sections"
          className="absolute right-1 bottom-full mb-2 w-56 rounded-lg border border-border bg-surface-1 p-2 shadow-xl"
        >
          <div className="mb-1 flex items-center justify-between px-2 py-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              More sections
            </span>
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              aria-label="Close more menu"
              className="rounded p-1 text-silver hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Additional admin navigation" className="space-y-1">
            {overflowItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold ${
                    active
                      ? "bg-surface-3 text-white"
                      : "text-silver hover:bg-surface-2 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      <nav
        aria-label="Quick admin navigation"
        className="grid grid-cols-5 items-center gap-1"
      >
        {primaryItems.slice(0, hasMore ? 4 : 5).map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 text-[10px] font-semibold ${
                active ? "bg-surface-3 text-white" : "text-silver"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        {hasMore && (
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            aria-label="More admin sections"
            className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 text-[10px] font-semibold ${
              moreOpen || moreActive ? "bg-surface-3 text-white" : "text-silver"
            }`}
          >
            <MoreHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>More</span>
          </button>
        )}
      </nav>
    </div>
  );
}

function Breadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  const title = parts.length
    ? parts[parts.length - 1].replaceAll("-", " ")
    : "dashboard";

  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted">
      <ol className="flex items-center gap-2">
        <li>
          <Link href="/admin" className="hover:text-white">
            Admin
          </Link>
        </li>
        {parts.length > 1 && (
          <>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="capitalize text-silver">
              {title}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}

export function AdminShell({ profile, children }: AdminShellProps) {
  return (
    <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface-1/90 p-5 lg:flex lg:flex-col">
        <Link
          href="/admin"
          className="font-display text-xl font-extrabold tracking-wide text-white"
        >
          BMCL <span className="text-muted">/ ADMIN</span>
        </Link>
        <p className="mt-1 truncate text-xs text-muted">{profile.display_name}</p>
        <div className="mt-8 flex-1">
          <AdminSidebarNav role={profile.role} />
        </div>
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-xs uppercase tracking-wider text-muted">
            {formatRole(profile.role)}
          </p>
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-2 text-sm text-silver hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              Public site
            </Link>
            <form action={signOut}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="w-full justify-start"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border bg-bg/80 px-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <Breadcrumbs />
            <p className="mt-1 truncate text-xs text-muted lg:hidden">
              {profile.display_name} · {formatRole(profile.role)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Open public site"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-silver hover:text-white lg:hidden"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Avatar
              name={profile.display_name}
              alt={`${profile.display_name} profile`}
              size="sm"
            />
            <form action={signOut} className="lg:hidden">
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </div>
        </header>
        <main id="admin-main" className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-1/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <AdminMobileNav role={profile.role} />
      </div>
    </div>
  );
}
