import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

type PageIntroProps = Readonly<{
  backLink?: Readonly<{ href: string; label: string }>;
  children?: ReactNode;
  description: ReactNode;
  eyebrow: ReactNode;
  id: string;
  title: ReactNode;
}>;

export function PageIntro({
  backLink,
  children,
  description,
  eyebrow,
  id,
  title,
}: PageIntroProps) {
  return (
    <Section aria-labelledby={id} spacing="compact" tone="white">
      <Container size="content">
        <div className="mx-auto max-w-4xl">
          {backLink ? (
            <Link
              className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-small py-2 font-label text-label font-semibold text-secondary transition-colors duration-fast ease-standard hover:text-primary motion-reduce:transition-none"
              href={backLink.href}
            >
              <span aria-hidden="true">←</span>
              {backLink.label}
            </Link>
          ) : null}
          <div className="motion-enter font-label text-label font-semibold uppercase text-secondary">
            {eyebrow}
          </div>
          <h1
            className="motion-enter mt-3 text-balance font-heading text-page-headline leading-tight font-semibold wrap-break-word [--motion-step:1]"
            id={id}
          >
            {title}
          </h1>
          <p className="motion-enter mt-4 max-w-reading text-pretty text-body-large [--motion-step:2]">
            {description}
          </p>
          {children}
        </div>
      </Container>
    </Section>
  );
}
