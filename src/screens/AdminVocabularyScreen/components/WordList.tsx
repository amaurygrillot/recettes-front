import { useState, type ReactNode } from 'react'
import type { WordKind } from '../../../api/vocabulary'
import { DataCell, DataRow, DataTable } from '../../../components/DataTable/DataTable'
import { ErrorBanner } from '../../../components/ErrorBanner/ErrorBanner'
import { IconButton } from '../../../components/IconButton/IconButton'
import { QuestionSheet } from '../../../components/QuestionSheet/QuestionSheet'
import { WIDE_QUERY } from '../../../lib/breakpoints'
import { formatRecipeCount } from '../../../lib/formatRecipeCount'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { kinds, strings } from '../strings'
import { useWordDeletion } from '../useWordDeletion'
import type { Word } from '../words'
import { WordEditor } from './WordEditor'

/** The indent of a category under another, a level at a time; past the third, nothing more to tell apart. */
const INDENTS = ['', 'pl-6', 'pl-12', 'pl-18']
const indentOf = ({ ancestors }: Word) => INDENTS[Math.min(ancestors.length, INDENTS.length - 1)]

/** The words of a kind: lines on a phone, a table on a desktop. Both change and delete a word in the same way. */
export function WordList({ kind, words }: { kind: WordKind; words: readonly Word[] }) {
  const wide = useMediaQuery(WIDE_QUERY)
  const [editedId, setEditedId] = useState<string>()
  // The keyboard goes back to where it was: on the button of the line that is back.
  const [leftId, setLeftId] = useState<string>()
  const deletion = useWordDeletion(kind)
  const { asked } = deletion

  const editorOf = (word: Word) =>
    word.id === editedId ? (
      <WordEditor
        kind={kind}
        words={words}
        word={word}
        onClose={() => {
          setEditedId(undefined)
          setLeftId(word.id)
        }}
      />
    ) : undefined
  const parts: ListParts = {
    kind,
    words,
    editorOf,
    reasonOf: ({ id }) => (deletion.blocked?.id === id ? deletion.blocked.reason : undefined),
    buttonsOf: (word) => (
      <div className="flex shrink-0 gap-2">
        <IconButton
          icon="edit"
          label={strings.edit(word.name)}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- only after its own form
          autoFocus={word.id === leftId}
          onClick={() => {
            setEditedId(word.id)
          }}
        />
        <IconButton
          icon="trash"
          label={strings.delete(word.name)}
          onClick={() => {
            deletion.ask(word)
          }}
        />
      </div>
    ),
  }

  return (
    <>
      {wide ? <WordTable {...parts} /> : <WordRows {...parts} />}
      <QuestionSheet
        open={deletion.open}
        title={strings.question(asked?.name ?? '')}
        text={kinds[kind].loss(asked?.count ?? 0)}
        confirm={kinds[kind].confirm}
        pendingLabel={strings.pending}
        variant="danger-outline"
        pending={deletion.pending}
        error={deletion.error}
        onConfirm={deletion.confirm}
        onClose={deletion.close}
      />
    </>
  )
}

interface ListParts {
  kind: WordKind
  words: readonly Word[]
  /** The form that takes the place of the line being changed. */
  editorOf: (word: Word) => ReactNode
  /** Why this word was not deleted. */
  reasonOf: (word: Word) => string | undefined
  buttonsOf: (word: Word) => ReactNode
}

function WordRows({ kind, words, editorOf, reasonOf, buttonsOf }: ListParts) {
  return (
    <ul>
      {words.map((word) => {
        const reason = reasonOf(word)
        return (
          <li key={word.id} className="border-t border-paper-300 first:border-t-0">
            {editorOf(word) ?? (
              <div className="flex flex-col gap-2 py-2">
                {reason !== undefined && <ErrorBanner message={reason} />}
                <div className={`flex items-center gap-3 ${indentOf(word) ?? ''}`}>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-body font-bold wrap-anywhere">{word.name}</span>
                    <span className="text-detail text-ink-700">
                      {kinds[kind].usage(word.count)}
                    </span>
                  </div>
                  {buttonsOf(word)}
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function WordTable({ kind, words, editorOf, reasonOf, buttonsOf }: ListParts) {
  const { tab, one, usageColumn } = kinds[kind]
  const isUnit = kind === 'units'
  const columns = [
    { label: one },
    ...(isUnit ? [{ label: strings.abbreviation }] : []),
    { label: usageColumn },
    { label: strings.actions },
  ]
  return (
    <DataTable label={tab} columns={columns}>
      {words.map((word) => {
        const editor = editorOf(word)
        const reason = reasonOf(word)
        if (editor !== undefined) {
          return (
            <DataRow key={word.id}>
              <DataCell columns={columns.length}>{editor}</DataCell>
            </DataRow>
          )
        }
        return (
          <DataRow key={word.id}>
            <DataCell>
              <div className={`flex flex-col gap-2 ${indentOf(word) ?? ''}`}>
                <span className="font-bold wrap-anywhere">{word.name}</span>
                {reason !== undefined && <ErrorBanner message={reason} />}
              </div>
            </DataCell>
            {isUnit && <DataCell>{word.abbreviation ?? strings.none}</DataCell>}
            <DataCell>{word.count === 0 ? strings.unused : formatRecipeCount(word.count)}</DataCell>
            <DataCell>{buttonsOf(word)}</DataCell>
          </DataRow>
        )
      })}
    </DataTable>
  )
}
