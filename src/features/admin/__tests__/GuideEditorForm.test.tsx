import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import GuideEditorForm from '../GuideEditorForm'
import seedNights from '../../../data/nights'

const insert = vi.fn()

vi.mock('../../../services/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    from: () => ({
      insert: (row: Record<string, unknown>) => {
        insert(row)
        return { select: () => ({ single: () => Promise.resolve({ data: { id: '1', ...row }, error: null }) }) }
      },
    }),
  },
}))

function renderForm() {
  render(
    <MemoryRouter>
      <GuideEditorForm nights={seedNights} takenSlugs={[]} onSaved={() => {}} />
    </MemoryRouter>,
  )
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('GuideEditorForm', () => {
  beforeEach(() => insert.mockClear())
  afterEach(cleanup)

  it('blocks publishing an incomplete post and says why', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Add a title.')
    expect(insert).not.toHaveBeenCalled()
  })

  it('saves a draft with a slug taken from the title', async () => {
    renderForm()
    type('Title', 'Free Comedy in Brent')
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Draft saved.')
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ slug: 'free-comedy-in-brent', status: 'draft' }))
  })

  it('publishes an ordinary article from a title, excerpt and body', async () => {
    renderForm()
    type('Title', 'Five Tips')
    type('Excerpt', 'Tips for a first open mic.')
    type('block 1 text', '## Arrive early\nSign-up fills fast.')
    fireEvent.click(screen.getByRole('button', { name: 'Publish' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Published.')
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'published',
        published_date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        data: expect.objectContaining({ blocks: [{ type: 'text', body: '## Arrive early\nSign-up fills fast.' }] }),
      }),
    )
  })

  it('places a listed night in the body, in the order chosen', async () => {
    const { id } = seedNights.find((n) => n.status === 'active')!
    renderForm()
    type('Title', 'Free Comedy')
    type('block 1 text', 'An intro.')
    type('Add a night', id)
    type('block 2 note', 'Good room.')
    fireEvent.click(screen.getByRole('button', { name: 'Move block 2 up' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }))

    await screen.findByRole('status')
    expect(insert.mock.calls[0][0].data.blocks).toEqual([
      { type: 'night', nightId: id, editorialNote: 'Good room.' },
      { type: 'text', body: 'An intro.' },
    ])
  })
})
