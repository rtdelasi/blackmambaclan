import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { RecruitmentForm } from "@/components/site/RecruitmentForm";
import { Badge, Container, Section } from "@/components/ui";
import { getRecruitmentContent } from "@/lib/queries/settings";

export const metadata: Metadata = {
  title: "Join the Clan",
  description:
    "Review Black Mamba Clan recruitment expectations and submit an application.",
  openGraph: {
    title: "Join Black Mamba Clan",
    description:
      "Review recruitment expectations and apply to join Black Mamba Clan.",
    type: "website",
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "BLACK MAMBA CLAN official crest",
      },
    ],
  },
};

export default async function RecruitPage() {
  const recruitmentContent = await getRecruitmentContent();

  return (
    <>
      <PageHeader
        eyebrow="RECRUITMENT"
        title="Join Black Mamba Clan"
        description="Share your competitive profile and tell us what you would bring to the squad."
      />

      <Section compact>
        <Container>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <h2 className="type-h2 text-white">Before you apply</h2>
            {recruitmentContent.isPlaceholder && (
              <Badge variant="outline">Placeholder copy</Badge>
            )}
          </div>
          <p className="mb-6 max-w-3xl text-sm text-muted">
            Review the requirements and expectations before submitting your
            application.
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-lg border border-border bg-surface-2 p-5 sm:p-6">
              <h3 className="font-display text-lg font-bold uppercase text-white">
                Requirements
              </h3>
              <ul className="mt-4 space-y-3">
                {recruitmentContent.requirements.map((requirement) => (
                  <li
                    key={requirement}
                    className="flex items-start gap-3 text-sm text-silver"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-white"
                    />
                    <span>{requirement}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-border bg-surface-2 p-5 sm:p-6">
              <h3 className="font-display text-lg font-bold uppercase text-white">
                What we expect
              </h3>
              <ul className="mt-4 space-y-3">
                {recruitmentContent.expectations.map((expectation) => (
                  <li
                    key={expectation}
                    className="flex items-start gap-3 text-sm text-silver"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-white"
                    />
                    <span>{expectation}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="mt-6 rounded-lg border border-border bg-surface-1 p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold uppercase text-white">
              Eligibility checklist
            </h3>
            <ul className="mt-4 grid gap-3 text-sm text-silver sm:grid-cols-2">
              {recruitmentContent.eligibilityChecklist.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-silver text-[10px] text-white"
                  >
                    +
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </Container>
      </Section>

      <Section surface="raised" compact>
        <Container>
          <div className="mb-6 max-w-2xl">
            <p className="type-mono-label text-silver">APPLICATION</p>
            <h2 className="type-h2 mt-2 text-white">
              Tell us about your game
            </h2>
            <p className="mt-2 text-sm text-muted">
              Complete each step, review your answers, then submit. Required
              fields are marked.
            </p>
          </div>
          <RecruitmentForm />
        </Container>
      </Section>
    </>
  );
}
