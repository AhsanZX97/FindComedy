import { supabase } from './supabase'
import { guideToRow, rowToGuide, type GuideRow } from '../utils/guideDraft'
import type { GuideArticle, GuideStatus, StoredGuide } from '../types/guide'

const BUCKET = 'guide-images'
const COLUMNS = 'id, slug, status, published_date, data'

/** Row-level security decides what comes back: article editors see drafts, everyone else only published. */
export async function getStoredGuides(): Promise<StoredGuide[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from('guides').select(COLUMNS)
  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => rowToGuide(row as GuideRow))
}

export async function saveGuide(article: GuideArticle, status: GuideStatus, id?: string): Promise<StoredGuide> {
  if (!supabase) throw new Error('Supabase is not configured')
  const row = { ...guideToRow(article, status), updated_at: new Date().toISOString() }
  const table = supabase.from('guides')
  const write = id ? table.update(row).eq('id', id) : table.insert(row)
  const { data, error } = await write.select(COLUMNS).single()
  if (error) {
    throw new Error(error.code === '23505' ? 'Another article already uses this URL slug.' : error.message)
  }
  return rowToGuide(data as GuideRow)
}

export async function deleteGuide(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase.from('guides').delete().eq('id', id).select('id')
  if (error) throw new Error(error.message)
  // Row-level security filters a forbidden delete to zero rows instead of raising.
  if (!data?.length) throw new Error('The post was not deleted. Check you are signed in with article access.')
}

export async function uploadGuideImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured')
  const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `${crypto.randomUUID()}.${extension}`
  const bucket = supabase.storage.from(BUCKET)
  const { error } = await bucket.upload(path, file, { contentType: file.type })
  if (error) throw new Error(error.message)
  return bucket.getPublicUrl(path).data.publicUrl
}
