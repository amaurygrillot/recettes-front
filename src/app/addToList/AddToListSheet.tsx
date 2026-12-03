import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { addListRow, useListsContaining, type ListEntry, type RecipeList } from '../../api/lists'
import { useRecipe } from '../../api/recipes'
import { useSession } from '../../api/session'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { Button } from '../../components/Button/Button'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { InfoNote } from '../../components/InfoNote/InfoNote'
import { ListFormActions } from '../../components/ListForm/ListForm'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { PHONE_QUERY } from '../../lib/breakpoints'
import { logger } from '../../lib/logger'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { failureIllustration } from '../failureIllustration'
import { DEFAULT_LIST_EMOJI } from '../ListFormDialog/ListFormDialog'
import { useListForm } from '../ListFormDialog/useListForm'
import { useListFormBody } from '../ListFormDialog/useListFormBody'
import { listsWords, MAX_LISTS } from '../listsWords'
import { useMember } from '../useMember'
import { useSessionNotice } from '../useSessionNotice'
import { ListRows } from './ListRows'
import { saveSheetResume, type SheetResume } from './sheetResume'
import { strings } from './strings'
import { useListRows } from './useListRows'

export interface AddToListSheetProps {
  recipeId: string
  /** The recipe's title; read from the API when the sheet opens without its card or page. */
  title: string | undefined
  /** What a lost session kept: the sheet reopens as it was. */
  resume: SheetResume | undefined
  /** Where the focus goes as it closes. */
  closingFocus: () => HTMLElement | null
  /** A change went through; `late` when the sheet had closed before the answer. */
  onChange: (entry: ListEntry, holds: boolean, late: { recipeTitle: string } | undefined) => void
  /** A change that did not go through after the sheet had closed: no row is there to say it. */
  onLateFailure: (words: string) => void
  /** A change refused by a lost session after the sheet had closed: the sheet has to come back. */
  onLateRefusal: (recipeTitle: string) => void
  /** « Terminé », the cross, Escape or the veil; told which lists still have a change on its way. */
  onClose: (recipeTitle: string, pending: ReadonlySet<string>) => void
  onRecipeGone: (late: boolean) => void
}

const SKELETON_ROWS = ['a', 'b', 'c', 'd', 'e', 'f'] as const

/** Rows to the shape of those to come (L14): the emoji, two lines and the box. */
function RowSkeletons() {
  return (
    <div className="flex flex-col pt-1">
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="flex h-18 items-center gap-3 border-b border-dashed border-paper-300 px-1 last:border-b-0"
        >
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-11/20 rounded-s" />
            <Skeleton className="h-3.5 w-3/10 rounded-s" />
          </div>
          <Skeleton className="size-10 shrink-0 rounded-box" />
        </div>
      ))}
    </div>
  )
}

const NEW_LIST = { name: '', emoji: DEFAULT_LIST_EMOJI }

/**
 * « Ajouter à une liste »: the member's lists as boxes, ticked where the recipe is, each change sent at
 * once; « Nouvelle liste » takes the place of the boxes in the same sheet (never two sheets) and files the
 * recipe in what it makes. If the session ends while it is open, what reopens it is kept for the member.
 */
export function AddToListSheet({
  recipeId,
  title,
  resume,
  closingFocus,
  onChange,
  onLateFailure,
  onLateRefusal,
  onClose,
  onRecipeGone,
}: AddToListSheetProps) {
  const queryClient = useQueryClient()
  const location = useLocation()
  const recipe = useRecipe(recipeId, title === undefined)
  const recipeTitle = title ?? recipe.data?.title ?? ''
  const lists = useListsContaining(recipeId)
  // Answers can come after the sheet has closed: they are told apart.
  const closed = useRef(false)
  useEffect(() => {
    closed.current = false
    return () => {
      closed.current = true
    }
  }, [])
  const rows = useListRows(recipeId, {
    onChange: (entry, holds) => {
      onChange(entry, holds, closed.current ? { recipeTitle } : undefined)
    },
    onFailed: (words) => {
      if (closed.current) onLateFailure(words)
    },
    onRefused: () => {
      if (closed.current) onLateRefusal(recipeTitle)
    },
    onRecipeGone: () => {
      onRecipeGone(closed.current)
    },
  })
  const [view, setView] = useState<'rows' | 'form'>(resume?.form === undefined ? 'rows' : 'form')
  const formId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const newListRef = useRef<HTMLButtonElement>(null)
  const rowInputs = useRef(new Map<string, HTMLInputElement>())
  /** What gets the focus once the sheet shows it. */
  const focusNext = useRef<'name' | 'new-list' | { row: string } | undefined>(undefined)
  const sideBySide = useMediaQuery(PHONE_QUERY)
  const form = useListForm({
    edited: undefined,
    initial: resume?.form ?? NEW_LIST,
    onSaved: (list) => void file(list),
    nameRef,
  })
  const { picking, body } = useListFormBody({
    form,
    formId,
    nameRef,
    note: (
      <div className="flex flex-col gap-4 text-detail text-ink-700">
        <p>{strings.willAdd}</p>
        <p>{strings.photoLater}</p>
      </div>
    ),
  })

  const gone =
    lists.error?.failure.kind === 'not-found' || recipe.error?.failure.kind === 'not-found'
  useEffect(() => {
    if (gone) onRecipeGone(false)
  }, [gone, onRecipeGone])

  // What the session dialog says is kept: the form's values, or the sheet to come back to.
  const keptBoxes = rows.refused ? 'add-to-list' : undefined
  useSessionNotice(view === 'form' ? 'list-form' : keptBoxes)
  const session = useSession()
  const member = useMember()
  const { name, emoji } = form
  const { refused } = rows
  useEffect(() => {
    if (session.status !== 'expired' || member === undefined) return
    logger.info('What reopens « Ajouter à une liste » is kept: the session expired')
    saveSheetResume(member.userId, {
      path: `${location.pathname}${location.search}`,
      recipeId,
      title: recipeTitle,
      refused,
      ...(view === 'form' ? { form: { name, emoji } } : {}),
    })
  }, [session.status, member, location, recipeId, recipeTitle, refused, view, name, emoji])

  useEffect(() => {
    const next = focusNext.current
    if (next === undefined) return
    let target: HTMLElement | null | undefined
    if (next === 'name') target = nameRef.current
    else if (next === 'new-list') target = newListRef.current
    else target = rowInputs.current.get(next.row)
    if (target === null || target === undefined) return
    focusNext.current = undefined
    target.focus()
    target.scrollIntoView({ block: 'nearest' })
  })

  const rowRef = useCallback(
    (listId: string) => (input: HTMLInputElement | null) => {
      if (input === null) return undefined
      rowInputs.current.set(listId, input)
      return () => {
        rowInputs.current.delete(listId)
      }
    },
    [],
  )

  function openForm() {
    form.reset(NEW_LIST)
    focusNext.current = 'name'
    setView('form')
  }

  function backToRows() {
    focusNext.current = 'new-list'
    setView('rows')
  }

  /** The list just made takes its place among the rows, with the recipe in it. */
  async function file(list: RecipeList) {
    addListRow(queryClient, recipeId, list)
    focusNext.current = { row: list.id }
    setView('rows')
    const filed = await rows.change({ ...list, containsRecipe: false }, true, {
      done: strings.created(list.name),
      failed: strings.createdEmpty(list.name),
      named: strings.notAdded(list.name),
    })
    if (filed) rows.setMessage({ words: strings.created(list.name), tone: 'success' })
  }

  function toggle(list: RecipeList) {
    const holds = list.containsRecipe !== true
    void rows.change(list, holds, {
      done: holds ? strings.added(recipeTitle, list.name) : strings.removed(recipeTitle, list.name),
      failed: holds ? strings.addFailed(list.name) : strings.removeFailed(list.name),
      named: holds ? strings.notAdded(list.name) : strings.notRemoved(list.name),
    })
  }

  const data = lists.data
  const limitReached = data !== undefined && data.length >= MAX_LISTS

  function listsBody() {
    if (data === undefined) {
      if (lists.error === null) {
        return (
          <LoadingRegion label={listsWords.loading}>
            <RowSkeletons />
          </LoadingRegion>
        )
      }
      const { failure } = lists.error
      const words =
        failure.kind === 'network' ? listsWords.failure.network : listsWords.failure.other
      return (
        <ErrorState
          size="compact"
          outline="dashed"
          title={words.title}
          description={words.description}
          illustration={failureIllustration(failure, 'large')}
        >
          <Button icon="refresh" fullWidth onClick={() => void lists.refetch()}>
            {listsWords.failure.retry}
          </Button>
        </ErrorState>
      )
    }
    if (data.length === 0) {
      return (
        <EmptyState
          size="compact"
          illustration={<Mascot mood="happy" size="large" />}
          title={strings.none.title}
          description={strings.none.description}
        >
          <Button ref={newListRef} icon="plus" fullWidth onClick={openForm}>
            {strings.newList}
          </Button>
        </EmptyState>
      )
    }
    return (
      <div className="flex flex-col gap-2 pt-1">
        {rows.message !== undefined && (
          <InfoNote tone={rows.message.tone}>{rows.message.words}</InfoNote>
        )}
        {limitReached && <InfoNote size="regular">{listsWords.limit}</InfoNote>}
        <ListRows
          lists={data}
          pending={rows.pending}
          errors={rows.errors}
          onToggle={toggle}
          rowRef={rowRef}
        />
      </div>
    )
  }

  /** « Nouvelle liste » and « Terminé »; one above the other on the narrowest phones, « Terminé » first. */
  function listsActions() {
    if (data === undefined || data.length === 0) return undefined
    const create = !limitReached && (
      // A little wider than « Terminé », with its words on one line.
      <div
        key="new"
        className="flex flex-col phone:grow-23 phone:basis-0 phone:*:px-2 phone:*:whitespace-nowrap"
      >
        <Button ref={newListRef} variant="secondary" icon="plus" fullWidth onClick={openForm}>
          {strings.newList}
        </Button>
      </div>
    )
    const done = (
      <div key="done" className="flex flex-col phone:grow-20 phone:basis-0">
        <Button
          fullWidth
          onClick={() => {
            onClose(recipeTitle, rows.pending)
          }}
        >
          {strings.done}
        </Button>
      </div>
    )
    return (
      <div className="flex w-full flex-col gap-2.5 phone:flex-row phone:gap-3">
        {sideBySide ? [create, done] : [done, create]}
      </div>
    )
  }

  function formActions() {
    // Fifty lists reached meanwhile: the way back is the only way.
    if (picking !== undefined || form.outcome !== 'ask') return undefined
    return (
      <ListFormActions
        formId={formId}
        mode="create"
        busy={form.busy}
        outcome="ask"
        submitText={strings.createAndAdd}
        onCancel={backToRows}
        onSeeLists={backToRows}
      />
    )
  }

  const inForm = view === 'form'
  return (
    <BottomSheet
      open
      look="form"
      onOpenChange={(open) => {
        // A list on its way cannot be abandoned: a double press must not make two.
        if (!open && !form.busy) onClose(recipeTitle, rows.pending)
      }}
      title={inForm ? (picking?.title ?? strings.newList) : strings.title}
      back={
        inForm ? (picking?.back ?? { label: strings.backToLists, onBack: backToRows }) : undefined
      }
      toolbar={
        inForm ? undefined : (
          <p className="truncate px-5 pb-2 text-notice text-ink-800 tablet:px-6">{recipeTitle}</p>
        )
      }
      // A form that a lost session kept reopens in its name.
      initialFocusRef={resume?.form === undefined ? undefined : nameRef}
      closingFocus={closingFocus}
      actions={inForm ? formActions() : listsActions()}
    >
      {inForm ? body : listsBody()}
      <p role="status" className="sr-only">
        {rows.announcement}
      </p>
    </BottomSheet>
  )
}
