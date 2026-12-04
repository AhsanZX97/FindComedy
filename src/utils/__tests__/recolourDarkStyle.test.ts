import { describe, it, expect } from 'vitest'
import { recolourDarkStyle } from '../recolourDarkStyle'

const style = () => ({
  version: 8,
  layers: [
    { id: 'background', paint: { 'background-color': 'rgb(12,12,12)' } },
    { id: 'highway_minor', paint: { 'line-color': '#181818', 'line-opacity': 0.9 } },
    { id: 'something_new', paint: { 'fill-color': '#000' } },
  ],
})

describe('recolourDarkStyle', () => {
  it('lifts the background and streets apart', () => {
    const [background, street] = recolourDarkStyle(style()).layers
    expect(background.paint).toEqual({ 'background-color': '#1f1f23' })
    expect(street.paint).toMatchObject({ 'line-color': '#3a3a41' })
  })

  it('keeps paint settings it does not recolour', () => {
    expect(recolourDarkStyle(style()).layers[1].paint).toMatchObject({ 'line-opacity': 0.9 })
  })

  it('leaves unknown layers and other style fields alone', () => {
    const result = recolourDarkStyle(style())
    expect(result.version).toBe(8)
    expect(result.layers[2]).toEqual(style().layers[2])
  })

  it('does not mutate the style it was given', () => {
    const input = style()
    recolourDarkStyle(input)
    expect(input).toEqual(style())
  })
})
