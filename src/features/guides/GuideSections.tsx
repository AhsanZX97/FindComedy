import type { GuideSection } from '../../types/guide'
import { splitParagraphs } from '../../utils/guideDraft'

export interface GuideSectionsProps {
  sections: GuideSection[]
}

export default function GuideSections({ sections }: GuideSectionsProps) {
  return (
    <>
      {sections.map((section, i) => (
        <section key={i} className="flex flex-col gap-2">
          {section.heading && <h2 className="text-lg font-display font-bold">{section.heading}</h2>}
          {splitParagraphs(section.body).map((paragraph, j) => (
            <p key={j} className="text-gray-700 dark:text-zinc-300 leading-relaxed">{paragraph}</p>
          ))}
        </section>
      ))}
    </>
  )
}
