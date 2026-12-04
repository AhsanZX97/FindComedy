import { Field, inputCls, sectionCls } from '../../components/NightFormFields'
import { slugify } from '../../utils/slug'
import type { GuideArticle } from '../../types/guide'
import GuidePhotoFields from './GuidePhotoFields'

export interface GuideDetailsFieldsProps {
  guide: GuideArticle
  /** True once published: changing the URL would break links and search results. */
  slugLocked: boolean
  onChange: (patch: Partial<GuideArticle>) => void
}

/** The headline parts every article has: title, excerpt and cover. */
export default function GuideDetailsFields({ guide, slugLocked, onChange }: GuideDetailsFieldsProps) {
  function changeTitle(title: string) {
    const followsTitle = !slugLocked && guide.slug === slugify(guide.title)
    onChange(followsTitle ? { title, slug: slugify(title) } : { title })
  }

  return (
    <section className={sectionCls}>
      <Field label="Title" required>
        <input aria-label="Title" value={guide.title} onChange={(e) => changeTitle(e.target.value)} placeholder="Post title" className={inputCls} />
      </Field>
      <Field label="Excerpt" required>
        <textarea aria-label="Excerpt" rows={2} value={guide.hook} onChange={(e) => onChange({ hook: e.target.value })} placeholder="One or two lines shown on the articles page and in search" className={inputCls} />
      </Field>
      <GuidePhotoFields label="Cover" title="Cover image" withAlt image={guide.coverImage} onChange={(coverImage) => onChange({ coverImage })} />
    </section>
  )
}
