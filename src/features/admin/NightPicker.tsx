import { selectCls } from '../../components/NightFormFields'
import { normalizeToBorough } from '../../utils/londonBoroughs'
import type { ComedyNight } from '../../types/comedyNight'

export interface NightPickerProps {
  nights: ComedyNight[]
  addedIds: Set<string>
  /** Nights in this borough are listed first. */
  borough: string
  onPick: (nightId: string) => void
}

export default function NightPicker({ nights, addedIds, borough, onPick }: NightPickerProps) {
  const inBorough = (night: ComedyNight) => Boolean(borough) && normalizeToBorough(night.venue.area) === borough
  const available = nights
    .filter((n) => n.status === 'active' && !addedIds.has(n.id))
    .sort((a, b) => Number(inBorough(b)) - Number(inBorough(a)) || a.name.localeCompare(b.name))

  return (
    <select aria-label="Add a night" value="" onChange={(e) => onPick(e.target.value)} className={selectCls}>
      <option value="" disabled>+ Add a night from the listings (optional)</option>
      {available.map((night) => (
        <option key={night.id} value={night.id}>
          {night.name} · {night.venue.name}{night.venue.area ? `, ${night.venue.area}` : ''}
        </option>
      ))}
    </select>
  )
}
