import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGuides } from '../../hooks/useGuides'
import { useNights } from '../../hooks/useNights'
import { listGuides } from '../../data/guides'
import type { StoredGuide } from '../../types/guide'
import Header from '../../components/Header'
import RequireArticleEditor from './RequireArticleEditor'
import GuideEditorForm from './GuideEditorForm'
import DeleteGuideButton from './DeleteGuideButton'

function AdminGuideEditorInner() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { stored } = useGuides()
  const nightsState = useNights()
  // useGuides loads once, so keep the latest save here for the status and slug lock.
  const [lastSaved, setLastSaved] = useState<StoredGuide>()

  const rows = stored.status === 'ready' ? stored.data : []
  const guide = lastSaved ?? rows.find((g) => g.id === id)
  const takenSlugs = [
    ...listGuides().map((g) => g.slug),
    ...rows.filter((g) => g.id !== guide?.id).map((g) => g.article.slug),
  ]
  const errorMessage =
    stored.status === 'error' ? stored.message : nightsState.status === 'error' ? nightsState.message : ''

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-gray-900 dark:text-white">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div>
          <Link to="/articles" className="text-xs text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300">← Articles</Link>
          <h1 className="text-2xl font-display font-bold mt-1">{guide ? 'Edit post' : 'New post'}</h1>
          {guide?.status === 'published' && (
            <Link to={`/articles/${guide.article.slug}`} className="text-sm text-amber-700 dark:text-amber-400 hover:underline">View live post →</Link>
          )}
        </div>

        {errorMessage ? (
          <p className="text-sm text-red-500">{errorMessage}</p>
        ) : stored.status !== 'ready' || nightsState.status !== 'ready' ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
          </div>
        ) : id && !guide ? (
          <p className="text-sm text-gray-500 dark:text-zinc-400">That post doesn't exist.</p>
        ) : (
          <>
            <GuideEditorForm initial={guide} nights={nightsState.data} takenSlugs={takenSlugs} onSaved={setLastSaved} />
            {guide && <DeleteGuideButton id={guide.id} onDeleted={() => navigate('/articles', { replace: true })} />}
          </>
        )}
      </main>
    </div>
  )
}

export default function AdminGuideEditor() {
  return (
    <RequireArticleEditor>
      <AdminGuideEditorInner />
    </RequireArticleEditor>
  )
}
