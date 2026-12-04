import { useState } from 'react'
import { Field, inputCls } from '../../components/NightFormFields'
import { uploadGuideImage } from '../../services/guidesService'
import type { GuideVenueEntry } from '../../types/guide'

export interface GuidePhotoFieldsProps {
  label: string
  image: GuideVenueEntry['image']
  onChange: (image: GuideVenueEntry['image']) => void
}

export default function GuidePhotoFields({ label, image, onChange }: GuidePhotoFieldsProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      const url = await uploadGuideImage(file)
      onChange({ url, credit: image?.credit ?? '', creditUrl: image?.creditUrl ?? '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Field label="Photo (JPG, PNG or WebP, up to 5 MB)">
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
          <input aria-label={`${label} photo credit`} value={image.credit} onChange={(e) => onChange({ ...image, credit: e.target.value })} placeholder="Photo credit, e.g. the night's account name" className={inputCls} />
          <input aria-label={`${label} credit link`} value={image.creditUrl} onChange={(e) => onChange({ ...image, creditUrl: e.target.value })} placeholder="https://www.instagram.com/…" className={inputCls} />
          <button type="button" onClick={() => onChange(undefined)} className="self-start text-xs font-medium text-red-500 hover:text-red-600">Remove photo</button>
        </div>
      )}
    </>
  )
}
