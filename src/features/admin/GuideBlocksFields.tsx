import { useRef, useState } from 'react'
import { Field, inputCls, sectionCls, sectionHeadingCls } from '../../components/NightFormFields'
import { moveItem, removeItem, replaceItem } from '../../utils/listEdits'
import type { ComedyNight } from '../../types/comedyNight'
import type { GuideBlock } from '../../types/guide'
import ListItemControls from './ListItemControls'
import GuidePhotoFields from './GuidePhotoFields'
import NightBlockFields from './NightBlockFields'
import NightPicker from './NightPicker'

export interface GuideBlocksFieldsProps {
  blocks: GuideBlock[]
  nights: ComedyNight[]
  borough: string
  onChange: (update: (blocks: GuideBlock[]) => GuideBlock[]) => void
}

const addCls = 'rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-gray-200 dark:ring-zinc-700 hover:ring-amber-400'

export default function GuideBlocksFields({ blocks, nights, borough, onChange }: GuideBlocksFieldsProps) {
  // Stable keys, so a photo upload still lands on its own block after a reorder.
  const [initialKeys] = useState(() => blocks.map(() => crypto.randomUUID()))
  const keys = useRef<string[]>(initialKeys)

  function add(block: GuideBlock) {
    keys.current = [...keys.current, crypto.randomUUID()]
    onChange((current) => [...current, block])
  }

  function move(from: number, to: number) {
    keys.current = moveItem(keys.current, from, to)
    onChange((current) => moveItem(current, from, to))
  }

  function remove(index: number) {
    keys.current = removeItem(keys.current, index)
    onChange((current) => removeItem(current, index))
  }

  function patch(key: string, changes: Partial<GuideBlock>) {
    const index = keys.current.indexOf(key)
    if (index < 0) return
    onChange((current) => replaceItem(current, index, { ...current[index], ...changes } as GuideBlock))
  }

  const nightIds = new Set(blocks.flatMap((b) => (b.type === 'night' ? [b.nightId] : [])))

  return (
    <section className={sectionCls}>
      <h2 className={sectionHeadingCls}>Body</h2>
      {blocks.map((block, i) => {
        const key = keys.current[i]
        const label = `block ${i + 1}`
        return (
          <div key={key} className="flex flex-col gap-3 rounded-xl bg-gray-50 dark:bg-zinc-800/50 p-4">
            <ListItemControls label={label} index={i} count={blocks.length} onMove={move} onRemove={remove} />
            {block.type === 'text' && (
              <Field label="Text">
                <textarea aria-label={`${label} text`} rows={10} value={block.body} onChange={(e) => patch(key, { body: e.target.value })} placeholder="Write here. Leave a blank line between paragraphs." className={inputCls} />
                <p className="mt-1 text-xs text-gray-400 dark:text-zinc-500">## Heading · ### Subheading · - bullet · 1. numbered · &gt; quote · **bold** · *italic* · [link](https://…)</p>
              </Field>
            )}
            {block.type === 'image' && (
              <>
                <GuidePhotoFields
                  label={label}
                  title="Image"
                  withAlt
                  image={block.url ? block : undefined}
                  onChange={(image) => patch(key, image ?? { url: '' })}
                />
                <input aria-label={`${label} caption`} value={block.caption ?? ''} onChange={(e) => patch(key, { caption: e.target.value })} placeholder="Caption (optional)" className={inputCls} />
              </>
            )}
            {block.type === 'night' && (
              <NightBlockFields label={label} entry={block} night={nights.find((n) => n.id === block.nightId)} onChange={(changes) => patch(key, changes)} />
            )}
          </div>
        )
      })}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => add({ type: 'text', body: '' })} className={addCls}>+ Text</button>
        <button type="button" onClick={() => add({ type: 'image', url: '' })} className={addCls}>+ Image</button>
      </div>
      <NightPicker nights={nights} addedIds={nightIds} borough={borough} onPick={(nightId) => add({ type: 'night', nightId, editorialNote: '' })} />
    </section>
  )
}
