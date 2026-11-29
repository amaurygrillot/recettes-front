import { useState, type ReactNode, type RefObject } from 'react'
import { formatRecipeCount } from '../../../lib/formatRecipeCount'
import { Emoji } from '../../../components/Emoji/Emoji'
import { Skeleton } from '../../../components/Skeleton/Skeleton'

/** The photo of the list as a banner: absent (the plain header), on its way (a placeholder), or ready. */
export type Banner = { status: 'none' } | { status: 'loading' } | { status: 'ready'; url: string }

export interface ListHeaderProps {
  name: string
  emoji: string
  recipeCount: number
  banner: Banner
  /**
   * The way back: a round cream button on a phone and a tablet; on a desktop a link above the title, or a
   * button when it is laid on the photo, which it is told.
   */
  back: (onPhoto: boolean) => ReactNode
  /** Over the photo, at the right: « ⋯ ». Beside the title on a desktop: the buttons. */
  actions: ReactNode
  /** Given when the page should start on its title. */
  titleRef?: RefObject<HTMLHeadingElement | null> | undefined
}

function Title({
  name,
  emoji,
  recipeCount,
  titleRef,
}: Omit<ListHeaderProps, 'banner' | 'back' | 'actions'>) {
  return (
    <div className="flex min-w-0 items-start gap-3 desktop:gap-4">
      <Emoji emoji={emoji} size="title" />
      <div className="min-w-0">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="font-title text-page-title [overflow-wrap:anywhere] text-ink-900 outline-none tablet:text-page-title-lg"
        >
          {name}
        </h1>
        <p className="text-body text-ink-700">{formatRecipeCount(recipeCount)}</p>
      </div>
    </div>
  )
}

/**
 * The top of an open list. With a photo: a banner (2:1, 3:1, 5:1) with the way back and « ⋯ » laid on it in
 * cream buttons, and the title on a cream plate that overlaps it by 24 px, so that no text sits on the picture.
 * Without one, or while the photo is not there (never the mosaic: it would pass for a chosen photo): the
 * way back, the emoji, the name and the count, and the menu. The photo is decoration: no link, no focus.
 */
export function ListHeader({ banner, back, actions, ...title }: ListHeaderProps) {
  const [undisplayable, setUndisplayable] = useState<string | undefined>(undefined)
  const broken = banner.status === 'ready' && banner.url === undisplayable
  if (banner.status === 'none' || broken) {
    return (
      <header className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-3 desktop:gap-4">
            {back(false)}
            <Title {...title} />
          </div>
          {actions}
        </div>
      </header>
    )
  }
  return (
    <header>
      <div className="relative aspect-banner overflow-hidden rounded-xl border-2 border-ink-900">
        {banner.status === 'ready' ? (
          <img
            src={banner.url}
            alt=""
            aria-hidden="true"
            draggable={false}
            onError={() => {
              setUndisplayable(banner.url)
            }}
            className="size-full object-cover"
          />
        ) : (
          <Skeleton className="size-full" />
        )}
        <div className="absolute top-3 left-3">{back(true)}</div>
        <div className="absolute top-3 right-3">{actions}</div>
      </div>
      <div className="relative mx-2 -mt-6 rounded-xl border-2 border-ink-900 bg-paper-50 p-3.5 shadow-card tablet:mx-4">
        <Title {...title} />
      </div>
    </header>
  )
}
