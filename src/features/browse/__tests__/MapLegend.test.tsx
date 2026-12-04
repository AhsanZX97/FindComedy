import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MapLegend from '../MapLegend'

describe('MapLegend', () => {
  it('lists only the types it is given', () => {
    render(<MapLegend types={['open-mic', 'showcase']} activeType={null} onToggle={() => {}} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.queryByText('Pro Night')).toBeNull()
  })

  it('reports the type that was clicked', () => {
    const onToggle = vi.fn()
    render(<MapLegend types={['showcase']} activeType={null} onToggle={onToggle} />)
    fireEvent.click(screen.getByRole('button', { name: 'Show Showcase on map' }))
    expect(onToggle).toHaveBeenCalledWith('showcase')
  })

  it('marks the active type as pressed', () => {
    render(<MapLegend types={['showcase', 'mixed']} activeType="mixed" onToggle={() => {}} />)
    expect(screen.getByRole('button', { name: 'Show Mixed Bill on map' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Show Showcase on map' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('renders nothing when there are no types', () => {
    const { container } = render(<MapLegend types={[]} activeType={null} onToggle={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })
})
