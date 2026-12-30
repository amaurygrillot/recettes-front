import type { WordKind } from '../../../api/vocabulary'
import { BottomSheet } from '../../../components/BottomSheet/BottomSheet'
import { Button } from '../../../components/Button/Button'
import { kinds, strings } from '../strings'
import { useWordForm } from '../useWordForm'
import type { Word } from '../words'
import { WordFields } from './WordFields'

export interface CreationSheetProps {
  kind: WordKind
  words: readonly Word[]
  open: boolean
  onClose: () => void
}

export function CreationSheet({ open, ...creation }: CreationSheetProps) {
  return (
    <BottomSheet
      open={open}
      title={kinds[creation.kind].creation}
      onOpenChange={(next) => {
        if (!next) creation.onClose()
      }}
    >
      <CreationForm {...creation} />
    </BottomSheet>
  )
}

/** Inside the sheet, so that each opening starts from empty fields. */
function CreationForm({ kind, words, onClose }: Omit<CreationSheetProps, 'open'>) {
  const form = useWordForm({ kind, words, onDone: onClose })
  const retryOr = form.failure === undefined ? strings.add : strings.retry
  return (
    <form
      noValidate
      className="flex flex-col gap-4 pt-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        form.submit()
      }}
    >
      <WordFields form={form} nameLabel={strings.name} />
      <Button type="submit" fullWidth busy={form.pending}>
        {form.pending ? strings.pending : retryOr}
      </Button>
      <Button variant="quiet" size="medium" disabled={form.pending} onClick={onClose}>
        {strings.cancel}
      </Button>
    </form>
  )
}
