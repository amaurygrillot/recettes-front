import { useEffect, useState, type RefObject } from 'react'
import type { ApiRequestError } from '../../api/failure'
import { useCreateList, useLists, useUpdateList, type RecipeList } from '../../api/lists'
import { LIST_NAME_MAX } from '../../components/ListForm/ListForm'
import { logger } from '../../lib/logger'
import { listFormProblem, type ListFormProblem } from './listFormProblem'
import { strings } from './strings'

export interface ListFormOptions {
  /** The list being changed, or nothing for a new one. */
  edited: RecipeList | undefined
  /** What the fields start with: the list as it is, the default, or what a lost session kept. */
  initial: { name: string; emoji: string }
  onSaved: (list: RecipeList) => void
  nameRef: RefObject<HTMLInputElement | null>
}

/**
 * The state and the sending of the list form: what is typed, what the form says about a refusal and
 * where, and the request that creates or renames. The server is the final authority, and its refusals
 * are always said (in our sentences); what is typed stays after every failure.
 */
export function useListForm({ edited, initial, onSaved, nameRef }: ListFormOptions) {
  const [name, setName] = useState(initial.name)
  const [emoji, setEmoji] = useState(initial.emoji)
  const [problem, setProblem] = useState<ListFormProblem | undefined>(undefined)
  const create = useCreateList()
  const update = useUpdateList()
  const lists = useLists()
  const mode: 'create' | 'edit' = edited === undefined ? 'create' : 'edit'
  const busy = create.isPending || update.isPending
  const tooLong = name.trim().length > LIST_NAME_MAX

  // A refusal about the name puts the focus on it, once the fields can take it again: they are locked while
  // the request is on its way, and a refusal arrives before they are unlocked.
  useEffect(() => {
    if (problem?.field !== undefined && !busy) nameRef.current?.focus()
    // Only a new refusal moves the focus: typing again changes the problem without a field.
  }, [problem, busy, nameRef])

  function submit() {
    if (busy) return
    const trimmed = name.trim()
    if (trimmed === '' || trimmed.length > LIST_NAME_MAX) {
      setProblem({
        field: trimmed === '' ? strings.problems.nameEmpty : strings.problems.nameTooLong,
        outcome: 'ask',
      })
      return
    }
    setProblem(undefined)
    logger.info('Sending a list', { mode })
    const callbacks = {
      onSuccess: onSaved,
      onError: (error: ApiRequestError) => {
        // A refused token is the session dialog's business: the form stays as it is, and is kept.
        if (error.failure.kind === 'unauthorized') return
        logger.warn('A list was refused', { mode, kind: error.failure.kind })
        setProblem(
          listFormProblem(error.failure, {
            mode,
            name: trimmed,
            lists: lists.data,
            editedId: edited?.id,
          }),
        )
      },
    }
    const changes = { name: trimmed, emoji }
    if (edited === undefined) create.mutate(changes, callbacks)
    else update.mutate({ id: edited.id, changes }, callbacks)
  }

  return {
    mode,
    name,
    changeName: (text: string) => {
      setName(text)
      // The refusal was about the name that was typed: typing again takes it away.
      setProblem((current) =>
        current === undefined ? undefined : { ...current, field: undefined },
      )
    },
    emoji,
    setEmoji,
    /** Starts again from these values, for a form that is shown several times. */
    reset: (values: { name: string; emoji: string }) => {
      setName(values.name)
      setEmoji(values.emoji)
      setProblem(undefined)
      create.reset()
      update.reset()
    },
    busy,
    /** The list turned out to be gone, from elsewhere than the form's own request (its photo). */
    markGone: () => {
      setProblem(
        listFormProblem(
          { kind: 'not-found', status: 404, detail: undefined },
          {
            mode,
            name,
            lists: lists.data,
            editedId: edited?.id,
          },
        ),
      )
    },
    nameError: problem?.field ?? (tooLong ? strings.problems.nameTooLong : undefined),
    banner: problem?.banner,
    outcome: problem?.outcome ?? 'ask',
    submit,
  }
}
