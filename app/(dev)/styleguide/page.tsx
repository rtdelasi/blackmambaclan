import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Container, Section, SectionHeader } from "@/components/ui";
import { StyleguideInteractive } from "./StyleguideInteractive";

export const metadata: Metadata = {
  title: "Design System Styleguide",
  robots: { index: false, follow: false },
};

const tokenSwatches = [
  { name: "--bg", className: "bg-bg", role: "Page canvas" },
  { name: "--surface-1", className: "bg-surface-1", role: "Raised sections" },
  { name: "--surface-2", className: "bg-surface-2", role: "Cards & panels" },
  { name: "--surface-3", className: "bg-surface-3", role: "Hover / elevated" },
  { name: "--border", className: "bg-border", role: "Hairline divider" },
  { name: "--white", className: "bg-white", role: "Primary text (18.8:1)" },
  { name: "--silver", className: "bg-silver", role: "Secondary text (12.4:1)" },
  { name: "--muted", className: "bg-muted", role: "Tertiary text (6.5:1)" },
  { name: "--accent", className: "bg-accent", role: "Crest white highlight" },
  { name: "--danger", className: "bg-danger", role: "Error state only" },
  { name: "--success", className: "bg-success", role: "Success state only" },
] as const;

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="flex-1">
      <Section compact reveal={false}>
        <Container>
          <div className="surface-featured chamfer-md border border-border-strong bg-surface-1 p-6 sm:p-10">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-silver/50 bg-bg p-1 surface-featured">
                <Image
                  src="/brand/mainlogo.png"
                  alt="BLACK MAMBA CLAN master crest"
                  fill
                  sizes="96px"
                  priority
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <p className="type-mono-label text-silver">
                  DEV ONLY · DESIGN SYSTEM · PHASE 3
                </p>
                <h1 className="type-hero text-white">BLACK MAMBA CLAN</h1>
                <p className="max-w-2xl text-sm text-silver sm:text-base">
                  Living style guide derived from the pure monochrome clan
                  crest. Returns 404 automatically in production builds.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section compact surface="raised">
        <Container>
          <SectionHeader
            index="01"
            eyebrow="BRAND & TOKENS"
            title="Logo Assets & Color System"
            description="100% neutral monochrome palette sampled from public/brand/mainlogo.png, paired with WCAG 2.2 AA verified UI state tokens."
          />

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="surface-card flex items-center gap-4 rounded-lg border border-border bg-surface-2 p-4">
              <Image
                src="/brand/logo-header.png"
                alt="Clean transparent header mark"
                width={56}
                height={56}
                className="h-14 w-14 shrink-0"
              />
              <div>
                <p className="font-mono text-xs text-white">logo-header.png</p>
                <p className="text-xs text-muted">128×128 transparent mark</p>
              </div>
            </div>
            <div className="surface-card flex items-center gap-4 rounded-lg border border-border bg-surface-2 p-4">
              <Image
                src="/brand/mainlogo.png"
                alt="Master crest with halo"
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-md object-cover"
              />
              <div>
                <p className="font-mono text-xs text-white">mainlogo.png</p>
                <p className="text-xs text-muted">640×640 master emblem</p>
              </div>
            </div>
            <div className="surface-card flex items-center gap-4 rounded-lg border border-border bg-surface-2 p-4">
              <Image
                src="/brand/og-image.png"
                alt="Open Graph 1200x630 social card"
                width={96}
                height={50}
                className="h-12 w-24 shrink-0 rounded border border-border object-cover"
              />
              <div>
                <p className="font-mono text-xs text-white">og-image.png</p>
                <p className="text-xs text-muted">1200×630 social preview</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {tokenSwatches.map((token) => (
              <div
                key={token.name}
                className="surface-card overflow-hidden rounded-md border border-border bg-surface-2"
              >
                <div
                  className={`h-14 w-full border-b border-border ${token.className}`}
                />
                <div className="p-3">
                  <p className="font-mono text-xs font-semibold text-white">
                    {token.name}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{token.role}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section compact reveal={false}>
        <Container>
          <SectionHeader
            index="02"
            eyebrow="TYPOGRAPHY"
            title="Fluid Type Scale"
            description="Barlow Condensed (display), Inter (body), and JetBrains Mono (stats & tags) using clamp()."
          />

          <div className="surface-card space-y-6 rounded-lg border border-border bg-surface-2 p-5 sm:p-8">
            <div>
              <p className="type-mono-label text-muted">.type-hero</p>
              <p className="type-hero mt-1 text-white">VENOMOUSLY DOMINANT</p>
            </div>
            <div>
              <p className="type-mono-label text-muted">.type-h1</p>
              <p className="type-h1 mt-1 text-white">
                COMPETITIVE EFOOTBALL HEADQUARTERS
              </p>
            </div>
            <div>
              <p className="type-mono-label text-muted">.type-h2</p>
              <p className="type-h2 mt-1 text-white">
                FIRST TEAM ROSTER & CHAMPIONS
              </p>
            </div>
            <div>
              <p className="type-mono-label text-muted">.type-h3</p>
              <p className="type-h3 mt-1 text-silver">
                TACTICAL DISCIPLINE · EST. 2023
              </p>
            </div>
            <div className="border-t border-border pt-4">
              <p className="type-mono-label text-muted">Body (Inter)</p>
              <p className="mt-1 max-w-2xl text-silver">
                Primary body text uses high-contrast off-white (`--white`) and
                secondary silver (`--silver`) on deep obsidian surfaces with zero
                glow on copy.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section compact surface="raised">
        <Container>
          <SectionHeader
            index="03"
            eyebrow="COMPONENTS"
            title="Primitives & Interactive States"
            description="Every UI primitive uses CSS variable tokens, accessible focus styles, and reduced-motion fallbacks."
          />
          <StyleguideInteractive />
        </Container>
      </Section>
    </main>
  );
}
