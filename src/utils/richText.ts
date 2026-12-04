/**
 * The light formatting an article's text blocks understand. It parses to data rather than
 * HTML, so the page and the prerender render it themselves and nothing typed is ever markup.
 */
export type InlineNode =
  | { type: 'text' | 'bold' | 'italic'; text: string }
  | { type: 'link'; text: string; href: string }

export type RichNode =
  | { type: 'paragraph' | 'heading' | 'subheading' | 'quote'; content: InlineNode[] }
  | { type: 'list'; ordered: boolean; items: InlineNode[][] }

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g
// Web addresses and paths on this site only: never javascript:, data: or protocol-relative.
const SAFE_HREF = /^(https?:\/\/|\/(?!\/))/

export function parseInline(source: string): InlineNode[] {
  const nodes: InlineNode[] = []
  let end = 0
  for (const match of source.matchAll(INLINE)) {
    const [whole, bold, italic, label, href] = match
    if (href && !SAFE_HREF.test(href)) continue
    if (match.index > end) nodes.push({ type: 'text', text: source.slice(end, match.index) })
    if (bold) nodes.push({ type: 'bold', text: bold })
    else if (italic) nodes.push({ type: 'italic', text: italic })
    else nodes.push({ type: 'link', text: label, href })
    end = match.index + whole.length
  }
  if (end < source.length) nodes.push({ type: 'text', text: source.slice(end) })
  return nodes
}

const PREFIXES = [
  { pattern: /^##\s+/, kind: 'heading' },
  { pattern: /^###\s+/, kind: 'subheading' },
  { pattern: /^>\s*/, kind: 'quote' },
  { pattern: /^[-*]\s+/, kind: 'bullet' },
  { pattern: /^\d+[.)]\s+/, kind: 'number' },
] as const

export function parseRichText(source: string): RichNode[] {
  const nodes: RichNode[] = []
  let paragraph: string[] = []

  function endParagraph() {
    if (paragraph.length > 0) nodes.push({ type: 'paragraph', content: parseInline(paragraph.join(' ')) })
    paragraph = []
  }

  for (const line of source.split('\n').map((l) => l.trim())) {
    const prefix = PREFIXES.find((p) => p.pattern.test(line))
    if (!prefix) {
      if (line) paragraph.push(line)
      else endParagraph()
      continue
    }
    endParagraph()
    const content = parseInline(line.replace(prefix.pattern, ''))
    if (prefix.kind === 'bullet' || prefix.kind === 'number') {
      const ordered = prefix.kind === 'number'
      const previous = nodes[nodes.length - 1]
      if (previous?.type === 'list' && previous.ordered === ordered) previous.items.push(content)
      else nodes.push({ type: 'list', ordered, items: [content] })
    } else {
      nodes.push({ type: prefix.kind, content })
    }
  }
  endParagraph()
  return nodes
}
