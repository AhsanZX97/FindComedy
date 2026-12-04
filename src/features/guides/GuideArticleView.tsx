import { Link } from 'react-router-dom'
import type { GuideArticle } from '../../types/guide'
import type { ResolvedGuideVenue } from '../../utils/guideVenues'
import GuideVenueCard from './GuideVenueCard'
import GuideVenueSkeleton from './GuideVenueSkeleton'
import ArticleBody from './ArticleBody'
import ArticleFigure from './ArticleFigure'

export interface GuideArticleViewProps {
  guide: GuideArticle
  venues: ResolvedGuideVenue[]
  nightsStatus: 'loading' | 'error' | 'ready'
  nightsError?: string
}

function formatGuideDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** The article itself, shared by the public page and the editor preview. */
export default function GuideArticleView({ guide, venues, nightsStatus, nightsError }: GuideArticleViewProps) {
  const fixedIds = new Set(guide.venues.map((venue) => venue.nightId))
  const fixedVenues = venues.filter((venue) => fixedIds.has(venue.night.id))

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-display font-bold tracking-tight">{guide.title}</h1>
        {guide.publishedDate && (
          <time dateTime={guide.publishedDate} className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Published {formatGuideDate(guide.publishedDate)}
          </time>
        )}
        {guide.intro && <p className="text-gray-600 dark:text-zinc-400 leading-relaxed">{guide.intro}</p>}
        <Link to="/articles" className="text-sm text-amber-700 dark:text-amber-400 hover:underline">
          ← All articles
        </Link>
      </div>

      {guide.coverImage && <ArticleFigure image={guide.coverImage} />}

      {nightsStatus === 'loading' && guide.venues.length > 0 && (
        <div className="flex flex-col gap-4">
          {guide.venues.map((venue) => (
            <GuideVenueSkeleton key={venue.nightId} />
          ))}
        </div>
      )}

      {nightsStatus === 'error' && (
        <div className="rounded-2xl bg-white dark:bg-zinc-900 p-8 text-center ring-1 ring-gray-200 dark:ring-zinc-800">
          <p className="text-gray-500 dark:text-zinc-400">{nightsError}</p>
        </div>
      )}

      {nightsStatus === 'ready' && fixedVenues.length > 0 && (
        <div className="flex flex-col gap-4">
          {fixedVenues.map((venue) => (
            <GuideVenueCard key={venue.night.id} venue={venue} />
          ))}
        </div>
      )}

      <ArticleBody blocks={guide.blocks ?? []} venues={venues} nightsLoading={nightsStatus === 'loading'} />

      {guide.closingNote && (
        <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">{guide.closingNote}</p>
      )}

      {guide.areaSlug && (
        <Link to={`/comedy/${guide.areaSlug}`} className="text-sm text-amber-700 dark:text-amber-400 hover:underline">
          See every comedy night in {guide.city} →
        </Link>
      )}
    </>
  )
}
