import { Button, Container, EmptyState, Section } from "@/components/ui";

export default function PublicNotFound() {
  return (
    <Section>
      <Container>
        <EmptyState
          title="Page Not Found"
          description="The requested Black Mamba Clan page does not exist or has moved."
          action={
            <Button href="/" variant="primary" size="sm" chamfer>
              Return Home
            </Button>
          }
        />
      </Container>
    </Section>
  );
}
