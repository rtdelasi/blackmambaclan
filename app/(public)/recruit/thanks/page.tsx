import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PageHeader } from "@/components/site/PageHeader";
import { Button, Card, CardContent, Container, Section } from "@/components/ui";

const SUCCESS_COOKIE = "bmc_recruitment_received";

export const metadata: Metadata = {
  title: "Application Received",
  description: "What happens after you apply to Black Mamba Clan.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Application Received | Black Mamba Clan",
    description: "Your recruitment application has been submitted.",
    type: "website",
  },
};

export default function RecruitThanksPage() {
  return (
    <Suspense fallback={<ThanksFallback />}>
      <RecruitThanksContent />
    </Suspense>
  );
}

async function RecruitThanksContent() {
  const cookieStore = await cookies();
  if (cookieStore.get(SUCCESS_COOKIE)?.value !== "1") {
    redirect("/recruit");
  }

  return (
    <>
      <PageHeader
        eyebrow="APPLICATION RECEIVED"
        title="Thanks for stepping up"
        description="Your application has been submitted to Black Mamba Clan."
      />
      <Section compact>
        <Container>
          <Card variant="featured" className="mx-auto max-w-2xl">
            <CardContent className="space-y-5 p-6 sm:p-8">
              <div>
                <h2 className="type-h3 text-white">What happens next?</h2>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  The recruitment team will review your competitive profile and
                  contact you using the details you provided. Please allow time
                  for the team to complete its review.
                </p>
              </div>
              <Button href="/" variant="secondary">
                Back to home
              </Button>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </>
  );
}

function ThanksFallback() {
  return (
    <Section compact>
      <Container>
        <div aria-busy="true" className="h-24 animate-pulse rounded-lg bg-surface-2" />
      </Container>
    </Section>
  );
}
