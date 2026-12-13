import { Button, Container, EmptyState, Section } from "@/components/ui";

export default function RootNotFound() {
  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container>
          <EmptyState
            title="404 · Page Not Found"
            description="The page you requested could not be found."
            action={
              <Button href="/" variant="primary" size="sm" chamfer>
                Back to Home
              </Button>
            }
          />
        </Container>
      </Section>
    </main>
  );
}
