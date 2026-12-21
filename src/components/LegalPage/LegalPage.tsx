import type { ReactNode } from 'react'

/** One part of a legal page: a heading, then paragraphs and, when there are some, a list. */
export interface LegalSection {
  heading: string
  paragraphs?: readonly string[]
  items?: readonly string[]
}

export interface LegalPageProps {
  title: string
  /** When the text last changed, said as a sentence (« Mise à jour : … »). */
  updated: string
  intro: string
  sections: readonly LegalSection[]
  /** The links that close the page. */
  children?: ReactNode
}

/**
 * A page of text that the law asks for (confidentialité, mentions légales): one reading column, a
 * heading per part, nothing else. The canvas has no board for it (docs/legal-pages.md).
 */
export function LegalPage({ title, updated, intro, sections, children }: LegalPageProps) {
  return (
    <main className="mx-auto flex max-w-reading flex-col gap-6 pt-5 pb-8 tablet:pt-7">
      <header className="flex flex-col gap-2">
        <h1 className="font-title text-page-title-lg">{title}</h1>
        <p className="text-detail text-ink-700">{updated}</p>
        <p className="text-body text-ink-900">{intro}</p>
      </header>
      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2.5">
          <h2 className="font-title text-title-3 text-ink-900">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-body text-ink-900">
              {paragraph}
            </p>
          ))}
          {section.items && (
            <ul className="flex list-disc flex-col gap-1.5 pl-6 text-body text-ink-900">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {children && <div className="flex flex-col gap-3">{children}</div>}
    </main>
  )
}
