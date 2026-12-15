import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge, Button, Container } from "@/components/ui";
import { SnakeBackground } from "@/components/site/SnakeBackground";
import type { SiteSettings } from "@/lib/queries/types";

export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center border-b border-border py-16 sm:py-24">
      <SnakeBackground opacity={0.035} segmentCount={40} speed={0.45} />
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="surface-featured relative mb-8 h-36 w-36 overflow-hidden rounded-full border border-silver/50 bg-bg p-1 sm:h-44 sm:w-44">
            <Image
              src="/brand/mainlogo.png"
              alt={`${settings.clanName} official crest`}
              fill
              sizes="(max-width: 640px) 144px, 176px"
              priority
              className="object-cover"
            />
          </div>

          <Badge variant="outline" className="mb-4">
            eFootball Mobile · Est. {settings.foundedYear}
          </Badge>

          <h1 className="type-hero text-white">{settings.clanName}</h1>

          <p className="mt-3 font-display text-xl font-bold tracking-[0.18em] text-silver uppercase sm:text-2xl">
            {settings.slogan}
          </p>

          <p className="mt-5 max-w-xl text-sm text-silver sm:text-base">
            {settings.heroIntro}
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <Button
              href="/recruit"
              variant="primary"
              size="lg"
              chamfer
              className="w-full sm:w-auto"
            >
              Join the Clan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              href="/players"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Meet the Roster
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
