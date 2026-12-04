import { Field, inputCls, selectCls, sectionCls, sectionHeadingCls } from '../../components/NightFormFields'
import { moveItem, removeItem, replaceItem } from '../../utils/listEdits'
import { normalizeToBorough } from '../../utils/londonBoroughs'
import type { ComedyNight } from '../../types/comedyNight'
import type { GuideVenueEntry } from '../../types/guide'
import ListItemControls from './ListItemControls'
import GuidePhotoFields from './GuidePhotoFields'

export interface GuideVenueFieldsProps {
  venues: GuideVenueEntry[]
  nights: ComedyNight[]
  /** Nights in this borough are listed first in the picker. */
  borough: string
  onChange: (venues: GuideVenueEntry[]) => void
}

function nightLabel(night: ComedyNight): string {
  return `${night.name} · ${night.venue.name}${night.venue.area ? `, ${night.venue.area}` : ''}`
}

export default function GuideVenueFields({ venues, nights, borough, onChange }: GuideVenueFieldsProps) {
  const added = new Set(venues.map((v) => v.nightId))
  const inBorough = (night: ComedyNight) => Boolean(borough) && normalizeToBorough(night.venue.area) === borough
  const available = nights
    .filter((n) => n.status === 'active' && !added.has(n.id))
    .sort((a, b) => Number(inBorough(b)) - Number(inBorough(a)) || a.name.localeCompare(b.name))

  return (
    <section className={sectionCls}>
      <h2 className={sectionHeadingCls}>Featured nights</h2>
      {venues.map((venue, i) => {
        const label = `night ${i + 1}`
        const night = nights.find((n) => n.id === venue.nightId)
        const update = (patch: Partial<GuideVenueEntry>) => onChange(replaceItem(venues, i, { ...venue, ...patch }))
        return (
          <div key={venue.nightId} className="flex flex-col gap-3 rounded-xl bg-gray-50 dark:bg-zinc-800/50 p-4">
            <p className="font-semibold text-gray-900 dark:text-white">{night ? nightLabel(night) : `Listing not found (${venue.nightId})`}</p>
            <ListItemControls label={label} index={i} count={venues.length} onMove={(from, to) => onChange(moveItem(venues, from, to))} onRemove={(index) => onChange(removeItem(venues, index))} />
            <Field label="Why it made the list" required>
              <textarea aria-label={`${label} note`} rows={4} value={venue.editorialNote} onChange={(e) => update({ editorialNote: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Price note">
              <input aria-label={`${label} price`} value={venue.priceNote ?? ''} onChange={(e) => update({ priceNote: e.target.value })} placeholder="e.g. Free entry" className={inputCls} />
            </Field>
            <Field label="Check before you go">
              <input aria-label={`${label} caveat`} value={venue.caveat ?? ''} onChange={(e) => update({ caveat: e.target.value })} className={inputCls} />
            </Field>
            <GuidePhotoFields label={label} image={venue.image} onChange={(image) => update({ image })} />
          </div>
        )
      })}
      <select
        aria-label="Add a night"
        value=""
        onChange={(e) => onChange([...venues, { nightId: e.target.value, editorialNote: '' }])}
        className={selectCls}
      >
        <option value="" disabled>+ Add a night from the listings</option>
        {available.map((night) => (
          <option key={night.id} value={night.id}>{nightLabel(night)}</option>
        ))}
      </select>
    </section>
  )
}
