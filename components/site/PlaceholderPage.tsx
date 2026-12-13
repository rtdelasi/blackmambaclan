import { Button, Container, EmptyState, Section } from "@/components/ui";
import { PageHeader } from "@/components/site/PageHeader";

export interface PlaceholderPageProps {
  eyebrow: string;
  title: string;
  description: string;
  emptyTitle?: string;
}

export function PlaceholderPage({
  eyebrow,
  title,
  description,
  emptyTitle,
}: PlaceholderPageProps) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <Section compact>
        <Container>
          <EmptyState
            title={emptyTitle ?? title}
            description={
              isDev
                ? "Coming in a later phase."
                : "This section is being prepared for launch."
            }
            action={
              <Button href="/" variant="secondary" size="sm">
                Back to Home
              </Button>
            }
          />
        </Container>
      </Section>
    </>
  );
}
