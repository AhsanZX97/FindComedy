import { useMemo } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useGuides } from '../../hooks/useGuides'
import { useNights } from '../../hooks/useNights'
import { resolveGuideVenues } from '../../utils/guideVenues'
import { buildGuideJsonLd } from '../../utils/guideJsonLd'
import { guideNightEntries } from '../../utils/guideBlocks'
import { useSeo, SITE_URL } from '../../hooks/useSeo'
import Header from '../../components/Header'
import GuideArticleView from './GuideArticleView'

export default function GuidePage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { guides, stored } = useGuides()
  const guide = guides.find((g) => g.slug === slug)
  const nightsState = useNights()
  const isLoading = !guide && stored.status === 'loading'

  const resolved = useMemo(() => {
    if (!guide || nightsState.status !== 'ready') return []
    return resolveGuideVenues(guideNightEntries(guide), nightsState.data)
  }, [guide, nightsState])

  useSeo({
    title: guide?.metaTitle ?? (isLoading ? 'Comedy Articles | FindComedy' : 'Article not found | FindComedy'),
    description: guide?.metaDescription,
    path: `/articles/${slug}`,
    type: 'article',
    image: guide?.coverImage?.url,
    jsonLd: guide ? buildGuideJsonLd(guide, resolved, SITE_URL) : undefined,
  })

  if (!guide && !isLoading) return <Navigate to="/articles" replace />

  return (
    <div className="min-h-dvh flex flex-col bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 flex flex-col gap-8">
        {guide ? (
          <GuideArticleView
            guide={guide}
            venues={resolved}
            nightsStatus={nightsState.status}
            nightsError={nightsState.status === 'error' ? nightsState.message : undefined}
          />
        ) : (
          <div className="h-48 rounded-2xl bg-white dark:bg-zinc-900 ring-1 ring-gray-200 dark:ring-zinc-800 animate-pulse" />
        )}
      </main>
    </div>
  )
}
