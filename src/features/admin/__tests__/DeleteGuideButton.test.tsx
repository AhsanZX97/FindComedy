import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import DeleteGuideButton from '../DeleteGuideButton'

const select = vi.fn()

vi.mock('../../../services/supabase', () => ({
  supabase: { from: () => ({ delete: () => ({ eq: () => ({ select }) }) }) },
}))

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('DeleteGuideButton', () => {
  beforeEach(() => select.mockReset())
  afterEach(cleanup)

  it('deletes only after confirmation', async () => {
    select.mockResolvedValue({ data: [{ id: '1' }], error: null })
    const onDeleted = vi.fn()
    render(<DeleteGuideButton id="1" onDeleted={onDeleted} />)

    click('Delete post')
    expect(select).not.toHaveBeenCalled()
    click('Yes, delete')

    await waitFor(() => expect(onDeleted).toHaveBeenCalled())
  })

  it('reports an error when the database removes nothing', async () => {
    select.mockResolvedValue({ data: [], error: null })
    const onDeleted = vi.fn()
    render(<DeleteGuideButton id="1" onDeleted={onDeleted} />)

    click('Delete post')
    click('Yes, delete')

    expect(await screen.findByRole('alert')).toHaveTextContent('not deleted')
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
