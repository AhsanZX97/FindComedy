import { Field, inputCls, sectionCls, sectionHeadingCls } from '../../components/NightFormFields'
import { moveItem, removeItem, replaceItem } from '../../utils/listEdits'
import type { GuideSection } from '../../types/guide'
import ListItemControls from './ListItemControls'

export interface GuideSectionFieldsProps {
  sections: GuideSection[]
  onChange: (sections: GuideSection[]) => void
}

export default function GuideSectionFields({ sections, onChange }: GuideSectionFieldsProps) {
  return (
    <section className={sectionCls}>
      <h2 className={sectionHeadingCls}>Extra sections (optional)</h2>
      {sections.map((section, i) => {
        const label = `section ${i + 1}`
        const update = (patch: Partial<GuideSection>) => onChange(replaceItem(sections, i, { ...section, ...patch }))
        return (
          <div key={i} className="flex flex-col gap-3 rounded-xl bg-gray-50 dark:bg-zinc-800/50 p-4">
            <ListItemControls label={label} index={i} count={sections.length} onMove={(from, to) => onChange(moveItem(sections, from, to))} onRemove={(index) => onChange(removeItem(sections, index))} />
            <Field label="Heading">
              <input aria-label={`${label} heading`} value={section.heading} onChange={(e) => update({ heading: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Text (blank line between paragraphs)">
              <textarea aria-label={`${label} text`} rows={6} value={section.body} onChange={(e) => update({ body: e.target.value })} className={inputCls} />
            </Field>
          </div>
        )
      })}
      <button type="button" onClick={() => onChange([...sections, { heading: '', body: '' }])} className="self-start text-sm font-medium text-amber-700 dark:text-amber-400 hover:underline">
        + Add a section
      </button>
    </section>
  )
}
