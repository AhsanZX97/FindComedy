export interface ListItemControlsProps {
  label: string
  index: number
  count: number
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
}

const buttonCls = 'text-xs font-medium text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-zinc-200 disabled:opacity-30'

export default function ListItemControls({ label, index, count, onMove, onRemove }: ListItemControlsProps) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(index, index - 1)} className={buttonCls}>↑ Up</button>
      <button type="button" aria-label={`Move ${label} down`} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} className={buttonCls}>↓ Down</button>
      <button type="button" aria-label={`Remove ${label}`} onClick={() => onRemove(index)} className="text-xs font-medium text-red-500 hover:text-red-600">Remove</button>
    </div>
  )
}
