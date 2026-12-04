import { useEffect, useMemo, useState } from 'react'
import { listGuides } from '../data/guides'
import { getStoredGuides } from '../services/guidesService'
import { mergeGuides } from '../utils/guideDraft'
import type { GuideArticle, StoredGuide } from '../types/guide'

type StoredState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: StoredGuide[] }

export interface GuidesResult {
  /** Bundled plus published database guides. Bundled ones are there from the first render. */
  guides: GuideArticle[]
  stored: StoredState
}

export function useGuides(): GuidesResult {
  const [stored, setStored] = useState<StoredState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    getStoredGuides()
      .then((data) => {
        if (!cancelled) setStored({ status: 'ready', data })
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setStored({ status: 'error', message: err instanceof Error ? err.message : 'Failed to load articles' })
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const guides = useMemo(() => {
    const published =
      stored.status === 'ready'
        ? stored.data.filter((g) => g.status === 'published').map((g) => g.article)
        : []
    return mergeGuides(listGuides(), published)
  }, [stored])

  return { guides, stored }
}
