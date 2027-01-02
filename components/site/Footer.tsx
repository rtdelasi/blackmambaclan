import Image from "next/image";
import Link from "next/link";
import { CurrentYear } from "@/components/site/CurrentYear";
import { Container } from "@/components/ui";
import type { SiteSettings } from "@/lib/queries/types";

const CLAN_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/leadership", label: "Leadership" },
  { href: "/news", label: "News" },
] as const;

const COMPETE_LINKS = [
  { href: "/players", label: "Roster" },
  { href: "/hall-of-fame", label: "Hall of Fame" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/media", label: "Media" },
  { href: "/recruit", label: "Apply to Join" },
] as const;

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = Object.entries(settings.socialLinks).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  return (
    <footer className="border-t border-border bg-surface-1/90 py-12 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/brand/logo-header.png"
                alt={`${settings.clanName} crest`}
                width={40}
                height={40}
                className="h-10 w-10 shrink-0"
              />
              <div>
                <p className="font-display text-lg font-extrabold tracking-wider text-white uppercase">
                  {settings.clanName}
                </p>
                <p className="font-mono text-[11px] tracking-widest text-muted uppercase">
                  {settings.motto} · Est. {settings.foundedYear}
                </p>
              </div>
            </Link>
            <p className="max-w-xs text-sm text-silver">
              Competitive eFootball Mobile clan headquarters. Organized squads,
              verified results, disciplined play.
            </p>
          </div>

          <div>
            <p className="type-mono-label text-muted">Clan</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CLAN_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-silver transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-mono-label text-muted">Compete</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMPETE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-silver transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-mono-label text-muted">Connect</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {socials.map(([platform, url]) => (
                <li key={platform}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-0.5 text-silver capitalize transition-colors hover:text-white"
                  >
                    {platform}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {settings.foundedYear}–<CurrentYear /> {settings.clanName}. All
            rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono uppercase tracking-wider">
              eFootball Mobile
            </span>
            <Link
              href="/admin"
              className="text-muted transition-colors hover:text-silver"
            >
              Admin
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
