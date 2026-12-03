import { classNames } from '../../lib/classNames'
import { Icon } from '../Icon/Icon'

export interface InfoNoteProps {
  children: string
  /** `info`: butter, with an « i ». `success`: green, the sentence alone (L13, a list just made). */
  tone?: 'info' | 'success'
  /** `regular`: what stands in for a button (the limit of fifty lists). */
  size?: 'compact' | 'regular'
}

const SIZES = {
  compact: { frame: 'gap-2.5 rounded-notice px-3 py-2.5 text-notice', icon: 22 },
  regular: { frame: 'gap-3 rounded-l p-3.5 text-body leading-6.5', icon: 24 },
}

/** A sentence set apart that concerns what is under it. */
export function InfoNote({ children, tone = 'info', size = 'compact' }: InfoNoteProps) {
  const success = tone === 'success'
  return (
    <p
      className={classNames(
        'flex items-start border-2 font-bold break-words text-ink-900',
        success ? 'border-herb bg-herb-bg' : 'border-ink-900 bg-butter-100',
        success ? 'rounded-m px-3 py-2 text-notice' : SIZES[size].frame,
      )}
    >
      {!success && (
        <span className="mt-px shrink-0">
          <Icon name="info" size={SIZES[size].icon} />
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </p>
  )
}
