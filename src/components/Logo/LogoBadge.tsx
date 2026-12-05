import { classNames } from '../../lib/classNames'
import { COCOTTE_LARGE } from './cocotteShapes'
import { LOGO_TONES } from './logoTones'
import { strings } from './strings'

export interface LogoBadgeProps {
  /** A 108 px cocotte on a phone (the welcome), instead of 88 px; from a tablet it is always 88 px. */
  large?: boolean
}

/**
 * The logo on a butter background (a band, or the stripes around a card): the cocotte keeps its colours and stands,
 * with the name under it, on a cream badge with an ink outline.
 */
export function LogoBadge({ large = false }: LogoBadgeProps) {
  return (
    <span
      role="img"
      aria-label={strings.name}
      className="inline-flex shrink-0 flex-col items-center gap-1 rounded-badge border-2 border-ink-900 bg-paper-50 px-2.5 pt-1 pb-2"
    >
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className={classNames(large ? 'size-27 tablet:size-22' : 'size-22', LOGO_TONES.color)}
      >
        {COCOTTE_LARGE}
      </svg>
      <span className="font-title text-logo-name whitespace-nowrap text-ink-900">
        {strings.name}
      </span>
    </span>
  )
}
