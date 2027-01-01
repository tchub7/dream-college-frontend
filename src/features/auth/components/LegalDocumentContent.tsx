import type { LegalSection } from "@/features/auth/config/legal";

interface LegalDocumentContentProps {
  title: string;
  version: string;
  updatedLabel: string;
  sections: readonly LegalSection[];
}

export function LegalDocumentContent({
  title,
  version,
  updatedLabel,
  sections,
}: LegalDocumentContentProps) {
  return (
    <div className="space-y-6 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
      <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          Version <span className="font-mono font-medium">{version}</span> · {updatedLabel}
        </p>
      </div>

      {sections.map((section) => (
        <section key={section.title} className="space-y-2.5">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {section.title}
          </h3>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {section.bullets && section.bullets.length > 0 && (
            <ul className="list-disc space-y-1.5 pl-5 text-zinc-600 dark:text-zinc-400">
              {section.bullets.map((bullet, index) => (
                <li key={index}>{bullet}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
