import type { GuideBlock } from '../../types/guide'
import type { ResolvedGuideVenue } from '../../utils/guideVenues'
import ArticleRichText from './ArticleRichText'
import ArticleFigure from './ArticleFigure'
import GuideVenueCard from './GuideVenueCard'
import GuideVenueSkeleton from './GuideVenueSkeleton'

export interface ArticleBodyProps {
  blocks: GuideBlock[]
  venues: ResolvedGuideVenue[]
  nightsLoading: boolean
}

export default function ArticleBody({ blocks, venues, nightsLoading }: ArticleBodyProps) {
  return blocks.map((block, i) => {
    if (block.type === 'text') return <ArticleRichText key={i} body={block.body} />
    if (block.type === 'image') return <ArticleFigure key={i} image={block} caption={block.caption} />
    if (nightsLoading) return <GuideVenueSkeleton key={i} />
    const venue = venues.find((v) => v.night.id === block.nightId)
    return venue ? <GuideVenueCard key={i} venue={venue} /> : null
  })
}
