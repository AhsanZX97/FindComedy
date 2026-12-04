import { Field, inputCls } from '../../components/NightFormFields'
import type { ComedyNight } from '../../types/comedyNight'
import type { GuideVenueEntry } from '../../types/guide'
import GuidePhotoFields from './GuidePhotoFields'

export interface NightBlockFieldsProps {
  label: string
  entry: GuideVenueEntry
  night: ComedyNight | undefined
  onChange: (patch: Partial<GuideVenueEntry>) => void
}

export default function NightBlockFields({ label, entry, night, onChange }: NightBlockFieldsProps) {
  return (
    <>
      <p className="font-semibold text-gray-900 dark:text-white">
        {night ? `${night.name} · ${night.venue.name}` : `Listing not found (${entry.nightId})`}
      </p>
      <Field label="Why it made the list">
        <textarea aria-label={`${label} note`} rows={4} value={entry.editorialNote} onChange={(e) => onChange({ editorialNote: e.target.value })} className={inputCls} />
      </Field>
      <Field label="Price note">
        <input aria-label={`${label} price`} value={entry.priceNote ?? ''} onChange={(e) => onChange({ priceNote: e.target.value })} placeholder="e.g. Free entry" className={inputCls} />
      </Field>
      <Field label="Check before you go">
        <input aria-label={`${label} caveat`} value={entry.caveat ?? ''} onChange={(e) => onChange({ caveat: e.target.value })} className={inputCls} />
      </Field>
      <GuidePhotoFields label={label} title="Photo" image={entry.image} onChange={(image) => onChange({ image })} />
    </>
  )
}
