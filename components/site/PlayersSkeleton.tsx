import { Container, Section, Skeleton } from "@/components/ui";

export function PlayersSkeleton() {
  return (
    <>
      <div className="sticky top-16 z-30 border-y border-border bg-bg/95 py-4">
        <Container className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
          <Skeleton className="h-6 w-40 sm:col-span-2 lg:col-span-5" />
        </Container>
      </div>
      <Section compact>
        <Container>
          <div className="mb-6 flex justify-between">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div
            aria-label="Loading players"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border border-border bg-surface-2 p-4"
              >
                <Skeleton className="aspect-[4/5] w-full" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
