import { useId, type ReactElement } from 'react'
import { classNames } from '../../lib/classNames'
import { LOGO_TONES, type LogoTone } from '../Logo/logoTones'
import {
  ASLEEP,
  celebrating,
  DEJECTED,
  HAPPY,
  hungry,
  LOST,
  SMITTEN,
  SURPRISED,
} from './mascotShapes'

/** Contente, dépitée, coup de cœur, surprise, perdue, endormie, en fête, à table. */
export type MascotMood =
  'happy' | 'dejected' | 'smitten' | 'surprised' | 'lost' | 'asleep' | 'celebrating' | 'hungry'

/** Width in px: 240 and up for empty states and error pages, 160 for cards, 96 for messages and dialogs, 64 and under for stamps and avatars. */
export type MascotSize = 'xl' | 'large' | 'medium' | 'small'

export interface MascotProps {
  mood: MascotMood
  size: MascotSize
  /** `on-butter` on a yellow background, where her yellow body would melt into it. */
  tone?: LogoTone
  /** A cream outline round her, as a sticker laid on a photo has. */
  sticker?: boolean
}

/** What each mood draws; those that clip a part need an id of their own, given by the mascot that draws them. */
const DRAWINGS: Record<MascotMood, (clipId: string) => ReactElement> = {
  happy: () => HAPPY,
  dejected: () => DEJECTED,
  smitten: () => SMITTEN,
  surprised: () => SURPRISED,
  lost: () => LOST,
  asleep: () => ASLEEP,
  celebrating,
  hungry,
}

const WIDTHS: Record<MascotSize, number> = { xl: 240, large: 160, medium: 96, small: 64 }

// The drawings are 200 x 220.
const HEIGHT_RATIO = 1.1

// How far the cream outline of a sticker goes round the drawing, in the drawing's own units.
const OUTLINE = 3.5

// The colours the drawings read that are not the logo's: the herb green, the party colours and the drool.
const EXTRA_COLORS = [
  '[--logo-herb:var(--color-herb)]',
  '[--logo-party-1:var(--color-party-pink)]',
  '[--logo-party-2:var(--color-party-teal)]',
  '[--logo-party-3:var(--color-party-blue)]',
  '[--logo-party-4:var(--color-party-yellow)]',
  '[--logo-party-5:var(--color-party-orange)]',
  '[--logo-party-6:var(--color-party-violet)]',
  '[--logo-drool:var(--color-drool)]',
  '[--logo-drool-shine:var(--color-drool-shine)]',
].join(' ')

/** Turns what it is given into the outline of a sticker alone: its shape, grown and filled cream. */
function OutlineFilter({ id }: { id: string }) {
  return (
    <filter id={id} x="-8%" y="-8%" width="116%" height="116%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={OUTLINE} result="grown" />
      <feFlood className="[flood-color:var(--color-paper-50)]" result="cream" />
      <feComposite in="cream" in2="grown" operator="in" />
    </filter>
  )
}

/**
 * A drawing with a sticker's outline behind it. A filter turns what it is given into a bitmap, which a tilt then blurs:
 * only a copy of the shapes goes through it, and the drawing itself stays sharp lines.
 */
function Sticker({ id, children }: { id: string; children: ReactElement }) {
  return (
    <>
      <defs>
        <OutlineFilter id={`${id}-outline`} />
      </defs>
      <use href={`#${id}-drawing`} filter={`url(#${id}-outline)`} />
      <g id={`${id}-drawing`}>{children}</g>
    </>
  )
}

/**
 * Mijotine, the cocotte of the logo grown up: its lid, its steam and its face change with the mood. Always
 * decorative: the place that shows her also says in words what happened, so the mood is never the only signal.
 */
export function Mascot({ mood, size, tone = 'color', sticker = false }: MascotProps) {
  const width = WIDTHS[size]
  const id = useId()
  const drawing = DRAWINGS[mood](`${id}-clip`)

  return (
    <svg
      viewBox="0 0 200 220"
      width={width}
      height={width * HEIGHT_RATIO}
      aria-hidden="true"
      className={classNames('shrink-0', LOGO_TONES[tone], EXTRA_COLORS)}
    >
      {sticker ? <Sticker id={id}>{drawing}</Sticker> : drawing}
    </svg>
  )
}
