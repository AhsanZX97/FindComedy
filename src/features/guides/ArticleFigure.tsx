import type { GuideImage } from '../../types/guide'

export interface ArticleFigureProps {
  image: GuideImage
  caption?: string
}

export default function ArticleFigure({ image: { url, alt, credit, creditUrl }, caption }: ArticleFigureProps) {
  return (
    <figure className="flex flex-col gap-2">
      <img src={url} alt={alt ?? ''} className="w-full rounded-2xl bg-gray-100 dark:bg-zinc-800" />
      {(caption || credit) && (
        <figcaption className="text-xs text-gray-500 dark:text-zinc-400">
          {caption}
          {caption && credit && ' · '}
          {credit &&
            (creditUrl ? (
              <a href={creditUrl} target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Photo: {credit}</a>
            ) : (
              `Photo: ${credit}`
            ))}
        </figcaption>
      )}
    </figure>
  )
}
