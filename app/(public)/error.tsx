"use client";

import { Button, Container, ErrorState, Section } from "@/components/ui";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Section>
      <Container>
        <ErrorState
          title="Unable to Load Page"
          description="An unexpected error occurred while loading this page. Please try again."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={reset} variant="primary" size="sm">
                Try Again
              </Button>
              <Button href="/" variant="secondary" size="sm">
                Back to Home
              </Button>
            </div>
          }
        />
      </Container>
    </Section>
  );
}
