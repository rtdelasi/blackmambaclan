import type { Metadata } from "next";
import { Button, Container, EmptyState, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminPlaceholderPage() {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <EmptyState
            title="Admin Dashboard"
            description={
              isDev
                ? "Admin CMS is built in Phases 10–11. Coming in a later phase."
                : "Admin dashboard is being prepared."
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
