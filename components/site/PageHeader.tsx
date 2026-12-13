import { Container } from "@/components/ui";

export interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="border-b border-border bg-surface-1/70 py-12 sm:py-16">
      <Container>
        <p className="type-mono-label text-silver">{eyebrow}</p>
        <h1 className="type-h1 mt-2 text-white">{title}</h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm text-silver sm:text-base">
            {description}
          </p>
        )}
      </Container>
    </div>
  );
}
