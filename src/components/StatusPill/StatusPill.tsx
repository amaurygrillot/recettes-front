import { classNames } from '../../lib/classNames'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/iconShapes'

export type StatusPillTone =
  | 'on'
  | 'off'
  | 'visible'
  | 'hidden'
  | 'failed'
  | 'waiting'
  | 'urgent'
  | 'todo'
  | 'locked'
  | 'blocked'

export interface StatusPillProps {
  /** Said in words and by an icon, never by the colour alone. */
  tone: StatusPillTone
  children: string
}

const TONES: Record<StatusPillTone, { look: string; icon: IconName }> = {
  on: { look: 'border-herb bg-herb-bg text-herb', icon: 'check' },
  off: { look: 'border-ink-500 bg-paper-50 text-ink-700', icon: 'minus' },
  visible: { look: 'border-herb bg-herb-bg text-herb', icon: 'eye' },
  hidden: { look: 'border-ink-500 bg-paper-50 text-ink-700', icon: 'eye-off' },
  failed: { look: 'border-brick bg-brick-bg text-brick', icon: 'alert' },
  waiting: { look: 'border-ink-500 bg-paper-50 text-ink-700', icon: 'clock' },
  urgent: { look: 'border-brick bg-brick-bg text-brick', icon: 'clock' },
  todo: { look: 'border-ink-900 bg-butter-200 text-ink-900', icon: 'clock' },
  locked: { look: 'border-ink-500 bg-paper-50 text-ink-700', icon: 'lock' },
  blocked: { look: 'border-brick bg-brick-bg text-brick', icon: 'lock' },
}

/** The state of something, in a word: « Activée », « Désactivée », « Masquée », « Raté », « Purgé dans 2 jours ». */
export function StatusPill({ tone, children }: StatusPillProps) {
  const { look, icon } = TONES[tone]
  return (
    <span
      className={classNames(
        'inline-flex min-h-8 shrink-0 items-center gap-1.5 self-start rounded-pill border-2 py-0.5 pr-3 pl-2.5 text-detail font-bold whitespace-nowrap',
        look,
      )}
    >
      <Icon name={icon} size={18} strokeWidth={2.8} />
      {children}
    </span>
  )
}
