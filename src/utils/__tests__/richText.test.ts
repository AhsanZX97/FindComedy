import { describe, it, expect } from 'vitest'
import { parseInline, parseRichText } from '../richText'

describe('parseRichText', () => {
  it('splits paragraphs on blank lines and joins wrapped lines', () => {
    expect(parseRichText('One\nstill one.\n\nTwo.')).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'One still one.' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Two.' }] },
    ])
  })

  it('reads headings and quotes without needing blank lines around them', () => {
    expect(parseRichText('## Big\n### Small\n> Said.\nAfter.').map((n) => n.type)).toEqual([
      'heading',
      'subheading',
      'quote',
      'paragraph',
    ])
  })

  it('groups consecutive bullets and numbers into lists', () => {
    expect(parseRichText('- a\n- b\n1. c\n2. d')).toEqual([
      { type: 'list', ordered: false, items: [[{ type: 'text', text: 'a' }], [{ type: 'text', text: 'b' }]] },
      { type: 'list', ordered: true, items: [[{ type: 'text', text: 'c' }], [{ type: 'text', text: 'd' }]] },
    ])
  })

  it('returns nothing for blank text', () => {
    expect(parseRichText('  \n\n ')).toEqual([])
  })
})

describe('parseInline', () => {
  it('reads bold, italic and links', () => {
    expect(parseInline('A **b** *c* [d](https://x.co) e')).toEqual([
      { type: 'text', text: 'A ' },
      { type: 'bold', text: 'b' },
      { type: 'text', text: ' ' },
      { type: 'italic', text: 'c' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'd', href: 'https://x.co' },
      { type: 'text', text: ' e' },
    ])
  })

  it('allows links to this site', () => {
    expect(parseInline('[here](/comedy/brent)')).toEqual([{ type: 'link', text: 'here', href: '/comedy/brent' }])
  })

  it('keeps unsafe link targets as plain text', () => {
    for (const source of ['[x](javascript:alert(1))', '[x](//evil.com)', '[x](data:text/html,1)']) {
      expect(parseInline(source).every((node) => node.type === 'text')).toBe(true)
    }
  })
})
