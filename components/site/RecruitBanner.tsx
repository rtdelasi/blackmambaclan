import { ArrowRight } from "lucide-react";
import { Button, Container, Section } from "@/components/ui";

export function RecruitBanner() {
  return (
    <Section compact>
      <Container>
        <div className="surface-featured chamfer-md border border-border-strong bg-surface-2 p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <p className="type-mono-label text-silver">RECRUITMENT OPEN</p>
              <h2 className="type-h2 text-white">
                Think You Belong in the Squad?
              </h2>
              <p className="text-sm text-silver sm:text-base">
                Submit your eFootball Mobile profile for our 3-match trial
                evaluation. Consistency, discipline, and composure come first.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button
                href="/recruit"
                variant="primary"
                size="lg"
                chamfer
                className="w-full sm:w-auto"
              >
                Apply Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href="/leaderboard"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                View Leaderboard
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
