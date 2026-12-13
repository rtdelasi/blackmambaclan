"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button, Container } from "@/components/ui";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/players", label: "Players" },
  { href: "/leadership", label: "Leadership" },
  { href: "/hall-of-fame", label: "Hall of Fame" },
  { href: "/media", label: "Media" },
  { href: "/news", label: "News" },
] as const;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Header({ clanName }: { clanName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const menuOpen = openForPath === pathname;
  const setMenuOpen = React.useCallback(
    (open: boolean) => setOpenForPath(open ? pathname : null),
    [pathname],
  );
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawer = drawerRef.current;
    const focusables = drawer
      ? Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      : [];
    (focusables[0] ?? drawer)?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && drawer) {
        const items = Array.from(
          drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (items.length === 0) {
          event.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, setMenuOpen]);

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-accent"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200",
          scrolled
            ? "border-b border-border bg-bg/92 backdrop-blur-md"
            : "border-b border-transparent bg-bg/45",
        )}
      >
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-md py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Image
              src="/brand/logo-header.png"
              alt={`${clanName} emblem`}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0"
            />
            <span className="font-display text-lg font-extrabold tracking-wider text-white uppercase sm:text-xl">
              {clanName}
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative px-3 py-2 font-display text-sm font-bold tracking-wider uppercase transition-colors",
                    active ? "text-white" : "text-silver hover:text-white",
                  )}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-0.5 left-3 h-0.5 bg-white"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              href="/recruit"
              variant="primary"
              size="sm"
              chamfer
              className="hidden sm:inline-flex"
            >
              Join
            </Button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-2 text-white transition-colors hover:border-silver lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-scrim backdrop-blur-[2px] lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            className="flex h-full w-full max-w-xs flex-col border-l border-border-strong bg-surface-1 p-5 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/brand/logo-header.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8"
                />
                <span className="font-display text-base font-extrabold tracking-wider uppercase">
                  {clanName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-2 text-silver hover:border-silver hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile primary navigation"
              className="mt-5 flex flex-1 flex-col gap-1 overflow-y-auto"
            >
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center justify-between rounded-md px-3.5 py-2.5 font-display text-lg font-bold tracking-wider uppercase transition-colors",
                      active
                        ? "border border-border-strong bg-surface-2 text-white"
                        : "text-silver hover:bg-surface-2 hover:text-white",
                    )}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-white"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-border pt-4">
              <Button
                href="/recruit"
                variant="primary"
                size="lg"
                chamfer
                onClick={() => setMenuOpen(false)}
                className="w-full"
              >
                Join the Clan
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
