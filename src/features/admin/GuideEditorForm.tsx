import { useState } from 'react'
import { saveGuide } from '../../services/guidesService'
import { cleanGuide, emptyGuide, guideWarnings, validateGuide } from '../../utils/guideDraft'
import { resolveGuideVenues } from '../../utils/guideVenues'
import { guideNightEntries } from '../../utils/guideBlocks'
import type { ComedyNight } from '../../types/comedyNight'
import type { GuideArticle, GuideBlock, GuideStatus, StoredGuide } from '../../types/guide'
import GuideArticleView from '../guides/GuideArticleView'
import GuideDetailsFields from './GuideDetailsFields'
import GuideBlocksFields from './GuideBlocksFields'
import GuideSettingsFields from './GuideSettingsFields'

export interface GuideEditorFormProps {
  initial?: StoredGuide
  nights: ComedyNight[]
  takenSlugs: string[]
  onSaved: (saved: StoredGuide) => void
}

type SaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved'; message: string }
  | { status: 'error'; errors: string[] }

const secondaryCls = 'rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-gray-200 dark:ring-zinc-700 hover:ring-amber-400 disabled:opacity-50'

function newPost(): GuideArticle {
  return { ...emptyGuide(), blocks: [{ type: 'text', body: '' }] }
}

function today(): string {
  return new Date().toLocaleDateString('en-CA')
}

export default function GuideEditorForm({ initial, nights, takenSlugs, onSaved }: GuideEditorFormProps) {
  const [guide, setGuide] = useState<GuideArticle>(() => initial?.article ?? newPost())
  const [preview, setPreview] = useState(false)
  const [save, setSave] = useState<SaveState>({ status: 'idle' })
  const isPublished = initial?.status === 'published'
  const warnings = guideWarnings(guide)

  function change(patch: Partial<GuideArticle>) {
    setGuide((current) => ({ ...current, ...patch }))
    setSave({ status: 'idle' })
  }

  function changeBlocks(update: (blocks: GuideBlock[]) => GuideBlock[]) {
    setGuide((current) => ({ ...current, blocks: update(current.blocks ?? []) }))
    setSave({ status: 'idle' })
  }

  async function submit(status: GuideStatus) {
    const article = status === 'published' && !guide.publishedDate ? { ...guide, publishedDate: today() } : guide
    const errors = validateGuide(article, status, takenSlugs)
    if (errors.length > 0) {
      setSave({ status: 'error', errors })
      return
    }
    setSave({ status: 'saving' })
    try {
      const saved = await saveGuide(article, status, initial?.id)
      // Keep what's typed: replacing it with the cleaned copy would drop blocks still being filled in.
      setGuide((current) => ({ ...current, publishedDate: article.publishedDate }))
      setSave({ status: 'saved', message: status === 'published' ? 'Published.' : 'Draft saved.' })
      onSaved(saved)
    } catch (err) {
      setSave({ status: 'error', errors: [err instanceof Error ? err.message : 'Save failed'] })
    }
  }

  const cleaned = cleanGuide(guide)

  return (
    <div className="flex flex-col gap-6">
      <button type="button" onClick={() => setPreview(!preview)} className={`${secondaryCls} self-start`}>
        {preview ? 'Back to editing' : 'Preview'}
      </button>

      {preview && (
        <div className="flex flex-col gap-8">
          <GuideArticleView guide={cleaned} venues={resolveGuideVenues(guideNightEntries(cleaned), nights)} nightsStatus="ready" />
        </div>
      )}
      {/* Hidden rather than unmounted, so an upload in progress isn't lost. */}
      <div className={preview ? 'hidden' : 'flex flex-col gap-6'}>
        <GuideDetailsFields guide={guide} slugLocked={isPublished} onChange={change} />
        <GuideBlocksFields blocks={guide.blocks ?? []} nights={nights} borough={guide.city} onChange={changeBlocks} />
        <GuideSettingsFields guide={guide} slugLocked={isPublished} onChange={change} />
      </div>

      {warnings.length > 0 && (
        <ul className="text-sm text-amber-700 dark:text-amber-400">
          {warnings.map((warning) => <li key={warning}>⚠ {warning}</li>)}
        </ul>
      )}
      {save.status === 'error' && (
        <ul role="alert" className="text-sm text-red-500">
          {save.errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      )}
      {save.status === 'saved' && (
        <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{save.message}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={save.status === 'saving'} onClick={() => void submit('published')} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50">
          {isPublished ? 'Update post' : 'Publish'}
        </button>
        <button type="button" disabled={save.status === 'saving'} onClick={() => void submit('draft')} className={secondaryCls}>
          {isPublished ? 'Unpublish to draft' : 'Save draft'}
        </button>
      </div>
    </div>
  )
}
