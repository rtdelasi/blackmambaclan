import { Container, Section, Skeleton } from "@/components/ui";

export default function PublicLoading() {
  return (
    <Section compact>
      <Container className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-12 w-2/3" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </Container>
    </Section>
  );
}
