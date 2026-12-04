import { Field, inputCls, selectCls, sectionCls, sectionHeadingCls } from '../../components/NightFormFields'
import { LONDON_BOROUGHS } from '../../utils/londonBoroughs'
import { slugify } from '../../utils/slug'
import type { GuideArticle } from '../../types/guide'

export interface GuideSettingsFieldsProps {
  guide: GuideArticle
  slugLocked: boolean
  onChange: (patch: Partial<GuideArticle>) => void
}

/** Everything with a sensible default, folded away until it's wanted. */
export default function GuideSettingsFields({ guide, slugLocked, onChange }: GuideSettingsFieldsProps) {
  return (
    <details className={sectionCls}>
      <summary className={`${sectionHeadingCls} cursor-pointer`}>Post settings (optional)</summary>
      <div className="mt-4 flex flex-col gap-4">
        <Field label="URL slug">
          <input aria-label="URL slug" value={guide.slug} disabled={slugLocked} onChange={(e) => onChange({ slug: e.target.value })} className={`${inputCls} disabled:opacity-60`} />
        </Field>
        <Field label="Publish date">
          <input aria-label="Publish date" type="date" value={guide.publishedDate} onChange={(e) => onChange({ publishedDate: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Borough (adds a link to its listings)">
          <select
            aria-label="Borough"
            value={guide.city}
            onChange={(e) => onChange({ city: e.target.value, areaSlug: e.target.value ? slugify(e.target.value) : undefined })}
            className={selectCls}
          >
            <option value="">Not about one borough</option>
            {LONDON_BOROUGHS.map((borough) => (
              <option key={borough} value={borough}>{borough}</option>
            ))}
          </select>
        </Field>
        <Field label="Search title">
          <input aria-label="Search title" value={guide.metaTitle} onChange={(e) => onChange({ metaTitle: e.target.value })} placeholder="Blank uses “Title | FindComedy”" className={inputCls} />
        </Field>
        <Field label="Search description">
          <textarea aria-label="Search description" rows={2} value={guide.metaDescription} onChange={(e) => onChange({ metaDescription: e.target.value })} placeholder="Blank uses the excerpt" className={inputCls} />
        </Field>
      </div>
    </details>
  )
}
