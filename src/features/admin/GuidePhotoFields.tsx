import { useState } from 'react'
import { Field, inputCls } from '../../components/NightFormFields'
import { uploadGuideImage } from '../../services/guidesService'
import type { GuideImage } from '../../types/guide'

export interface GuidePhotoFieldsProps {
  label: string
  title: string
  image: GuideImage | undefined
  /** Ask for alt text, for pictures that belong to the article itself. */
  withAlt?: boolean
  onChange: (image: (GuideImage & { credit: string; creditUrl: string }) | undefined) => void
}

export default function GuidePhotoFields({ label, title, image, withAlt, onChange }: GuidePhotoFieldsProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const current = {
    url: image?.url ?? '',
    alt: image?.alt,
    credit: image?.credit ?? '',
    creditUrl: image?.creditUrl ?? '',
  }

  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      onChange({ ...current, url: await uploadGuideImage(file) })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Field label={`${title} (JPG, PNG or WebP, up to 5 MB)`}>
        <input
          aria-label={`${label} photo`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void upload(file)
          }}
          className="text-sm text-gray-500 dark:text-zinc-400"
        />
      </Field>
      {uploading && <p className="text-sm text-gray-500 dark:text-zinc-400">Uploading…</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {image && (
        <div className="flex flex-col gap-3">
          <img src={image.url} alt="" className="h-24 w-24 rounded-lg object-cover object-top" />
          {withAlt && (
            <input aria-label={`${label} description`} value={current.alt ?? ''} onChange={(e) => onChange({ ...current, alt: e.target.value })} placeholder="Describe the picture (alt text)" className={inputCls} />
          )}
          <input aria-label={`${label} photo credit`} value={current.credit} onChange={(e) => onChange({ ...current, credit: e.target.value })} placeholder={withAlt ? 'Photo credit (optional)' : "Photo credit, e.g. the night's account name"} className={inputCls} />
          <input aria-label={`${label} credit link`} value={current.creditUrl} onChange={(e) => onChange({ ...current, creditUrl: e.target.value })} placeholder={withAlt ? 'Credit link, https://… (optional)' : 'https://www.instagram.com/…'} className={inputCls} />
          <button type="button" onClick={() => onChange(undefined)} className="self-start text-xs font-medium text-red-500 hover:text-red-600">Remove photo</button>
        </div>
      )}
    </>
  )
}
