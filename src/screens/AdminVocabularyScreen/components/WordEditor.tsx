import type { WordKind } from '../../../api/vocabulary'
import { Button } from '../../../components/Button/Button'
import { strings } from '../strings'
import { useWordForm } from '../useWordForm'
import type { Word } from '../words'
import { WordFields } from './WordFields'

export interface WordEditorProps {
  kind: WordKind
  words: readonly Word[]
  word: Word
  onClose: () => void
}

/** The fields in the place of the line: Enter saves, Escape gives up. */
export function WordEditor({ kind, words, word, onClose }: WordEditorProps) {
  const form = useWordForm({ kind, words, word, onDone: onClose })
  const retryOr = form.failure === undefined ? strings.save : strings.retry
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape, from any of its fields
    <form
      noValidate
      aria-label={strings.edit(word.name)}
      className="flex flex-col gap-3 py-3"
      onSubmit={(event) => {
        event.preventDefault()
        form.submit()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !form.pending) onClose()
      }}
    >
      <WordFields form={form} nameLabel={strings.newName} />
      <div className="grid grid-cols-2 gap-3 wide:flex">
        <Button type="submit" size="medium" busy={form.pending}>
          {form.pending ? strings.pending : retryOr}
        </Button>
        <Button variant="secondary" size="medium" disabled={form.pending} onClick={onClose}>
          {strings.cancel}
        </Button>
      </div>
      {word.count > 0 && <p className="text-detail text-ink-700">{strings.willShow(word.count)}</p>}
    </form>
  )
}
