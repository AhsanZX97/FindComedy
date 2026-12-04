import { Link } from 'react-router-dom'
import type { GuidesResult } from '../../hooks/useGuides'

export interface GuideAdminPanelProps {
  stored: GuidesResult['stored']
}

/** Admin-only controls on the guides index: create a post, and reopen ones made here. */
export default function GuideAdminPanel({ stored }: GuideAdminPanelProps) {
  return (
    <section aria-label="Manage guides" className="flex flex-col gap-3">
      <Link
        to="/admin/guides/new"
        className="self-start rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
      >
        Create new post
      </Link>
      {stored.status === 'error' && <p className="text-sm text-red-500">{stored.message}</p>}
      {stored.status === 'ready' && stored.data.length > 0 && (
        <ul className="flex flex-col gap-1">
          {stored.data.map((guide) => (
            <li key={guide.id}>
              <Link to={`/admin/guides/${guide.id}`} className="text-sm text-amber-700 dark:text-amber-400 hover:underline">
                Edit “{guide.article.title}” ({guide.status})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
