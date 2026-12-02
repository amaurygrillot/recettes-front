import { useState, type ReactNode, type RefObject } from 'react'
import { classNames } from '../../../lib/classNames'
import { DESKTOP_QUERY } from '../../../lib/breakpoints'
import { formatRecipeCount } from '../../../lib/formatRecipeCount'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { Emoji } from '../../../components/Emoji/Emoji'
import { Skeleton } from '../../../components/Skeleton/Skeleton'
import { ownRowOf, type Beside, type OwnRow } from '../ownRow'

/** The photo of the list as a banner: absent (the plain header), on its way (a placeholder), or ready. */
export type Banner = { status: 'none' } | { status: 'loading' } | { status: 'ready'; url: string }

/** Past this many characters a name takes the smaller size on a phone (L4). */
const LONG_NAME = 60

const UNDER_ALWAYS = 'max-tablet:order-last max-tablet:basis-full'

/** What takes the name's block under the two buttons, by what is beside it. */
const OWN_ROW: Record<Beside, Record<OwnRow, string | false>> = {
  menu: {
    never: false,
    narrow: 'max-phone-l:order-last max-phone-l:basis-full',
    always: UNDER_ALWAYS,
  },
  button: {
    never: false,
    narrow: 'max-phone-m:order-last max-phone-m:basis-full',
    always: UNDER_ALWAYS,
  },
}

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
  /** « ⋯ » at the right on a phone and a tablet. On a desktop the buttons, at the right of the way back. */
  actions: ReactNode
  /** The action is a button with its word, not the round « ⋯ ». */
  wideActions?: boolean | undefined
  /** For a page that starts on its title, or gives it the focus back. */
  titleRef?: RefObject<HTMLHeadingElement | null> | undefined
}

type TitleProps = Pick<ListHeaderProps, 'name' | 'emoji' | 'recipeCount' | 'titleRef'> & {
  /** The smaller phone size, of a long name on a row of its own. */
  small?: boolean
}

function Title({ name, emoji, recipeCount, titleRef, small = false }: TitleProps) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <Emoji emoji={emoji} size="title" />
      <div className="min-w-0 flex-1">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className={classNames(
            'font-title [overflow-wrap:anywhere] hyphens-auto text-ink-900 outline-none tablet:text-list-title desktop:text-list-title-lg',
            small ? 'text-section-title' : 'text-page-title',
          )}
        >
          {name}
        </h1>
        <p className="mt-0.5 text-body leading-6.5 whitespace-nowrap text-ink-800">
          {formatRecipeCount(recipeCount)}
        </p>
      </div>
    </div>
  )
}

/**
 * Without a photo: one row on a phone and a tablet, where a name that does not fit goes under the two others
 * (under 360 px none fits); on a desktop the way back and the actions on one row, the title under them.
 */
function PlainHeader({ back, actions, wideActions, ...title }: Omit<ListHeaderProps, 'banner'>) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  if (desktop) {
    return (
      <header className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          {back(false)}
          {actions}
        </div>
        <Title {...title} />
      </header>
    )
  }
  const long = title.name.length > LONG_NAME
  const beside = wideActions === true ? 'button' : 'menu'
  return (
    <header className="flex flex-wrap items-start gap-x-2.5 gap-y-3">
      {back(false)}
      <div
        className={classNames(
          'min-w-0 flex-1 max-phone:order-last max-phone:basis-full',
          OWN_ROW[beside][ownRowOf(title.name, beside)],
        )}
      >
        <Title {...title} small={long} />
      </div>
      <div className="ml-auto">{actions}</div>
    </header>
  )
}

/**
 * The top of an open list. With a photo: a banner (2:1, 3:1, 5:1) with the way back and « ⋯ » laid on it in
 * cream buttons, and the title on a cream plate that overlaps it, so that no text sits on the picture.
 * Without one, or while the photo is not there (never the mosaic: it would pass for a chosen photo): the
 * way back, the emoji, the name and the count, and the menu. The photo is decoration: no link, no focus.
 */
export function ListHeader({ banner, ...header }: ListHeaderProps) {
  const [undisplayable, setUndisplayable] = useState<string | undefined>(undefined)
  const broken = banner.status === 'ready' && banner.url === undisplayable
  if (banner.status === 'none' || broken) return <PlainHeader {...header} />
  const { back, actions, ...title } = header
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
        {/* 12 px from the banner's edge (16 on a desktop), its 2 px border included. */}
        <div className="absolute top-2.5 left-2.5 desktop:top-3.5 desktop:left-3.5">
          {back(true)}
        </div>
        <div className="absolute top-2.5 right-2.5 desktop:top-3.5 desktop:right-3.5">
          {actions}
        </div>
      </div>
      {/* On a desktop the plate is as wide as what it holds. */}
      <div className="desktop:flex">
        <div className="relative mx-3 -mt-6 min-w-0 rounded-xl border-2 border-ink-900 bg-paper-50 px-3.5 py-3 shadow-card desktop:mx-6 desktop:-mt-8.5">
          <Title {...title} />
        </div>
      </div>
    </header>
  )
}
