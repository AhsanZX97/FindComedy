import { Field, inputCls, selectCls, sectionCls, sectionHeadingCls } from '../../components/NightFormFields'
import { LONDON_BOROUGHS } from '../../utils/londonBoroughs'
import { slugify } from '../../utils/slug'
import type { GuideArticle } from '../../types/guide'

export interface GuideDetailsFieldsProps {
  guide: GuideArticle
  /** True once published: changing the URL would break links and search results. */
  slugLocked: boolean
  onChange: (patch: Partial<GuideArticle>) => void
}

export default function GuideDetailsFields({ guide, slugLocked, onChange }: GuideDetailsFieldsProps) {
  function changeTitle(title: string) {
    const followsTitle = !slugLocked && guide.slug === slugify(guide.title)
    onChange(followsTitle ? { title, slug: slugify(title) } : { title })
  }

  return (
    <section className={sectionCls}>
      <h2 className={sectionHeadingCls}>Post details</h2>
      <Field label="Title" required>
        <input aria-label="Title" value={guide.title} onChange={(e) => changeTitle(e.target.value)} placeholder="e.g. Free Comedy and Open Mics in Brent" className={inputCls} />
      </Field>
      <Field label="URL slug" required>
        <input aria-label="URL slug" value={guide.slug} disabled={slugLocked} onChange={(e) => onChange({ slug: e.target.value })} className={`${inputCls} disabled:opacity-60`} />
      </Field>
      <Field label="Borough">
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
      <Field label="Publish date">
        <input aria-label="Publish date" type="date" value={guide.publishedDate} onChange={(e) => onChange({ publishedDate: e.target.value })} className={inputCls} />
      </Field>
      <Field label="Hook (card teaser)" required>
        <textarea aria-label="Hook" rows={2} value={guide.hook} onChange={(e) => onChange({ hook: e.target.value })} className={inputCls} />
      </Field>
      <Field label="Intro" required>
        <textarea aria-label="Intro" rows={4} value={guide.intro} onChange={(e) => onChange({ intro: e.target.value })} className={inputCls} />
      </Field>
      <Field label="Closing note">
        <textarea aria-label="Closing note" rows={2} value={guide.closingNote ?? ''} onChange={(e) => onChange({ closingNote: e.target.value })} className={inputCls} />
      </Field>
      <Field label="Search title">
        <input aria-label="Search title" value={guide.metaTitle} onChange={(e) => onChange({ metaTitle: e.target.value })} placeholder="Blank uses “Title | FindComedy”" className={inputCls} />
      </Field>
      <Field label="Search description">
        <textarea aria-label="Search description" rows={2} value={guide.metaDescription} onChange={(e) => onChange({ metaDescription: e.target.value })} placeholder="Blank uses the hook" className={inputCls} />
      </Field>
    </section>
  )
}
