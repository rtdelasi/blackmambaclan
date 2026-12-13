import type { Metadata } from "next";
import { Button, Container, EmptyState, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <EmptyState
            title="Admin Sign In"
            description={
              isDev
                ? "Authentication is wired in Phase 10. Coming in a later phase."
                : "Staff sign-in is being prepared for launch."
            }
            action={
              <Button href="/" variant="secondary" size="sm">
                Back to Public Site
              </Button>
            }
          />
        </Container>
      </Section>
    </main>
  );
}
