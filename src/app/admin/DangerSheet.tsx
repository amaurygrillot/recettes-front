import { useState } from 'react'
import type { ApiFailure } from '../../api/failure'
import { useTwoFactorStatus } from '../../api/twoFactor'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { Button } from '../../components/Button/Button'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { Facts, type Fact } from '../../components/Facts/Facts'
import { Icon } from '../../components/Icon/Icon'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { TextField } from '../../components/TextField/TextField'
import { CodeInput } from '../codeEntry/CodeInput'
import { CodeSubmitButton } from '../codeEntry/CodeSubmitButton'
import { useCodeEntry } from '../codeEntry/useCodeEntry'
import { paths } from '../paths'
import { strings } from './strings'

const words = strings.danger

/** « L’ail » typed with a straight apostrophe, or with other spaces, is the same word to whoever types it. */
function asTyped(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

interface DangerQuestion {
  /** What is about to change, line by line. */
  facts: readonly Fact[]
  /** What cannot be taken back. */
  warning: string
  /** The word to type: the name of who or what is touched. */
  word: string
  confirm: string
  /** The server takes it without a code from an administrator who has no second factor (a recipe). */
  codeOptional?: boolean
  pending: boolean
  /** Sends the code; `refuse` is given what the server answers instead of accepting it. */
  onSubmit: (code: string | undefined, refuse: (failure: ApiFailure) => void) => void
  onClose: () => void
}

export interface DangerSheetProps extends DangerQuestion {
  open: boolean
  title: string
}

/** The one mechanism of the dangerous actions (board 91): read the summary, type the word, give a fresh code. */
export function DangerSheet({ open, title, ...question }: DangerSheetProps) {
  const { pending, onClose } = question
  return (
    <BottomSheet
      look="tall"
      open={open}
      title={title}
      locked={pending}
      onOpenChange={(next) => {
        if (!next && !pending) onClose()
      }}
    >
      <DangerContent {...question} />
    </BottomSheet>
  )
}

function DangerContent(question: DangerQuestion) {
  const { facts, warning, codeOptional = false } = question
  // Without a second factor there is no code to give: say so before anything is typed.
  const unprotected = useTwoFactorStatus().data?.active === false
  return (
    <div className="flex flex-col gap-4 pt-1.5">
      <Facts facts={facts} />
      <p className="flex items-start gap-2.5 text-body font-bold text-brick">
        <span className="shrink-0">
          <Icon name="alert" size={24} strokeWidth={2.4} />
        </span>
        {warning}
      </p>
      {unprotected && !codeOptional ? (
        <>
          <DashedNote icon="lock">{words.noCode}</DashedNote>
          <LinkButton to={paths.account} fullWidth>
            {strings.setup.action}
          </LinkButton>
        </>
      ) : (
        <DangerForm {...question} withCode={!unprotected} />
      )}
    </div>
  )
}

/** Inside the sheet, so that each opening starts from empty fields. A refused code leaves the word in place. */
function DangerForm({
  word,
  confirm,
  pending,
  withCode,
  onSubmit,
  onClose,
}: DangerQuestion & { withCode: boolean }) {
  const entry = useCodeEntry()
  const [typed, setTyped] = useState('')
  const ready = (entry.ready || !withCode) && asTyped(typed) === asTyped(word)

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready && !pending) onSubmit(withCode ? entry.code : undefined, entry.refuse)
      }}
    >
      <TextField
        label={words.typeToConfirm(word)}
        value={typed}
        readOnly={pending}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => {
          setTyped(event.target.value)
        }}
      />
      {entry.bannerText && <ErrorBanner message={entry.bannerText} />}
      {withCode && <CodeInput entry={entry} pending={pending} />}
      <CodeSubmitButton
        entry={{ ...entry, ready }}
        pending={pending}
        label={confirm}
        variant="danger"
      />
      <Button variant="quiet" size="medium" fullWidth disabled={pending} onClick={onClose}>
        {words.cancel}
      </Button>
    </form>
  )
}
