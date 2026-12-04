import { useState } from 'react'
import { deleteGuide } from '../../services/guidesService'

export interface DeleteGuideButtonProps {
  id: string
  onDeleted: () => void
}

type DeleteState =
  | { status: 'idle' }
  | { status: 'confirming' }
  | { status: 'deleting' }
  | { status: 'error'; message: string }

export default function DeleteGuideButton({ id, onDeleted }: DeleteGuideButtonProps) {
  const [state, setState] = useState<DeleteState>({ status: 'idle' })

  async function confirmDelete() {
    setState({ status: 'deleting' })
    try {
      await deleteGuide(id)
      onDeleted()
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : 'Delete failed' })
    }
  }

  if (state.status === 'idle' || state.status === 'error') {
    return (
      <div className="flex flex-col gap-2 items-start">
        {state.status === 'error' && <p role="alert" className="text-sm text-red-500">{state.message}</p>}
        <button type="button" onClick={() => setState({ status: 'confirming' })} className="text-sm font-medium text-red-500 hover:text-red-600">
          Delete post
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-gray-700 dark:text-zinc-300">Delete this post for good?</span>
      <button type="button" disabled={state.status === 'deleting'} onClick={() => void confirmDelete()} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
        Yes, delete
      </button>
      <button type="button" disabled={state.status === 'deleting'} onClick={() => setState({ status: 'idle' })} className="text-sm font-medium text-gray-500 dark:text-zinc-400">
        Cancel
      </button>
    </div>
  )
}
