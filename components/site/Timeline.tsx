import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Reveal,
} from "@/components/ui";

export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description?: string | null;
  href?: string;
}

export function Timeline({
  items,
  label,
}: {
  items: TimelineItem[];
  label: string;
}) {
  if (items.length === 0) return null;

  return (
    <ol
      aria-label={label}
      className="relative space-y-5 before:absolute before:inset-y-2 before:left-3 before:w-px before:bg-border-strong md:before:left-1/2"
    >
      {items.map((item, index) => {
        const content = (
          <Card interactive={Boolean(item.href)} className="h-full">
            <CardHeader>
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                {item.date}
              </p>
              <CardTitle className="mt-2 text-lg">{item.title}</CardTitle>
            </CardHeader>
            {item.description && (
              <CardContent className="text-sm leading-relaxed text-silver">
                {item.description}
              </CardContent>
            )}
          </Card>
        );

        return (
          <li
            key={item.id}
            className="relative grid grid-cols-[1.5rem_minmax(0,1fr)] items-stretch gap-x-4 md:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] md:gap-x-0"
          >
            <span
              aria-hidden="true"
              className="relative z-10 col-start-1 row-start-1 mt-6 size-6 rounded-full border-4 border-bg bg-silver md:col-start-2 md:justify-self-center"
            />
            <Reveal
              className={
                index % 2 === 0
                  ? "col-start-2 row-start-1 md:col-start-1 md:pr-8 md:text-right"
                  : "col-start-2 row-start-1 md:col-start-3 md:pl-8"
              }
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {content}
                </Link>
              ) : (
                content
              )}
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
