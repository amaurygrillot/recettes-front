import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { CheckboxRow } from '../../components/CheckboxRow/CheckboxRow'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { downloadText } from '../../lib/downloadText'
import { formatLongDate } from '../../lib/formatLongDate'
import { logger } from '../../lib/logger'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { strings } from './strings'

export interface RecoveryCodesProps {
  codes: readonly string[]
  /** They are put away. */
  onFinish: () => void
  pending?: boolean
  failureText?: string | undefined
}

const { codes: words, file } = strings

/** The ten codes, the date, and nothing else: whoever finds the file learns no account from it. */
function asFile(codes: readonly string[]): string {
  const today = formatLongDate(new Date().toISOString()) ?? ''
  return [file.heading(today), '', ...codes, ''].join('\n')
}

/** The ten recovery codes, shown this once: the way out opens only once they are said to be put away. */
export function RecoveryCodes({
  codes,
  onFinish,
  pending = false,
  failureText,
}: RecoveryCodesProps) {
  const [putAway, setPutAway] = useState(false)
  const titleRef = useFocusOnMount<HTMLHeadingElement>()

  return (
    <>
      <h1 ref={titleRef} tabIndex={-1} className="font-title text-page-title outline-none">
        {words.title}
      </h1>
      <p className="text-body text-ink-900">{words.intro}</p>
      <ul
        aria-label={words.list}
        className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-2 rounded-l border-3 border-dashed border-ink-500 bg-paper-50 p-3.5 font-code text-body text-ink-900"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <Button
        variant="secondary"
        size="medium"
        icon="download"
        fullWidth
        onClick={() => {
          logger.info('Saving the recovery codes on the device')
          downloadText(file.name, asFile(codes))
        }}
      >
        {words.download}
      </Button>
      <div className="font-bold">
        <CheckboxRow
          label={words.putAway}
          checked={putAway}
          onChange={(event) => {
            setPutAway(event.target.checked)
          }}
        />
      </div>
      {failureText !== undefined && <ErrorBanner message={failureText} />}
      <Button fullWidth busy={pending} disabled={!putAway && !pending} onClick={onFinish}>
        {pending ? words.finishing : words.finish}
      </Button>
    </>
  )
}
