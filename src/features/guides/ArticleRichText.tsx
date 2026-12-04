import { Link } from 'react-router-dom'
import { parseRichText, type InlineNode } from '../../utils/richText'

export interface ArticleRichTextProps {
  body: string
}

const linkCls = 'text-amber-700 dark:text-amber-400 underline hover:no-underline'
const textCls = 'text-gray-700 dark:text-zinc-300 leading-relaxed'

function Inline({ nodes }: { nodes: InlineNode[] }) {
  return nodes.map((node, i) => {
    if (node.type === 'bold') return <strong key={i}>{node.text}</strong>
    if (node.type === 'italic') return <em key={i}>{node.text}</em>
    if (node.type !== 'link') return node.text
    return node.href.startsWith('/') ? (
      <Link key={i} to={node.href} className={linkCls}>{node.text}</Link>
    ) : (
      <a key={i} href={node.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{node.text}</a>
    )
  })
}

export default function ArticleRichText({ body }: ArticleRichTextProps) {
  return (
    <div className="flex flex-col gap-4">
      {parseRichText(body).map((node, i) => {
        if (node.type === 'list') {
          const List = node.ordered ? 'ol' : 'ul'
          return (
            <List key={i} className={`${textCls} flex flex-col gap-1 pl-5 ${node.ordered ? 'list-decimal' : 'list-disc'}`}>
              {node.items.map((item, j) => <li key={j}><Inline nodes={item} /></li>)}
            </List>
          )
        }
        const content = <Inline nodes={node.content} />
        if (node.type === 'heading') return <h2 key={i} className="mt-2 text-xl font-display font-bold">{content}</h2>
        if (node.type === 'subheading') return <h3 key={i} className="text-lg font-display font-bold">{content}</h3>
        if (node.type === 'quote') {
          return <blockquote key={i} className={`${textCls} border-l-4 border-amber-400 pl-4 italic`}>{content}</blockquote>
        }
        return <p key={i} className={textCls}>{content}</p>
      })}
    </div>
  )
}
