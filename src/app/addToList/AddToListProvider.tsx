import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { listKeys } from '../../api/listKeys'
import { settleListChanges, type ListEntry, type RecipeList } from '../../api/lists'
import { rereadGoneRecipe } from '../../api/recipes'
import { useSession } from '../../api/session'
import { logger } from '../../lib/logger'
import { listsWords } from '../listsWords'
import { listIdOf, loginPath, paths } from '../paths'
import { useToasts } from '../useToasts'
import { AddToListSheet } from './AddToListSheet'
import { focusAfterSheet } from './focusAfterSheet'
import { intentOf, withIntent } from './intent'
import { clearSheetResume, readSheetResume, type SheetResume } from './sheetResume'
import { strings } from './strings'
import { AddToListContext, type OpenAddToList } from './useAddToList'

interface SheetRequest {
  recipeId: string
  title: string | undefined
  opener: HTMLElement | null
  /** The page it belongs to: moving to another one ends it. */
  pathname: string
  /** The member whose lists it shows: nobody else sees it. */
  owner: string
  resume: SheetResume | undefined
}

/**
 * Owns « Ajouter à une liste » for the whole app, so that a card that leaves its page does not take the
 * sheet with it. It opens from a card or a recipe's page, by itself for a visitor back from the login (the
 * address names the recipe) or for a member back from a lost session. A visitor is sent to the login. While
 * it is open the pages under it keep what they show; as it closes, what it changed is read again, and a
 * card whose recipe left the list on show leaves, said and with the focus moved on.
 */
export function AddToListProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toasts = useToasts()
  const session = useSession()
  const member = session.status === 'member' ? session.userId : undefined
  const [sheet, setSheet] = useState<SheetRequest | undefined>(undefined)
  const [announcement, setAnnouncement] = useState('')
  const open = sheet !== undefined
  const openRef = useRef(false)
  /** Whether anything went through since it opened, and the lists the recipe left. */
  const changed = useRef(false)
  const removed = useRef(new Map<string, ListEntry>())
  const focusTarget = useRef<HTMLElement | null>(null)

  const here = `${location.pathname}${location.search}${location.hash}`
  const intent = intentOf(here)
  // A member back on a page whose address names a recipe, or that a lost session left with the sheet open.
  const arrival = member === undefined ? undefined : `${member}:${location.key}`
  const [seenArrival, setSeenArrival] = useState<string | undefined>(undefined)
  if (arrival !== seenArrival) {
    setSeenArrival(arrival)
    const kept = member === undefined ? undefined : readSheetResume(member)
    const { pathname } = location
    if (kept?.path === `${pathname}${location.search}`) {
      const { recipeId, title } = kept
      setSheet({ recipeId, title, opener: null, pathname, owner: member ?? '', resume: kept })
    } else if (member !== undefined && intent.recipeId !== undefined) {
      const recipeId = intent.recipeId
      const owner = member
      setSheet({ recipeId, title: undefined, opener: null, pathname, owner, resume: undefined })
    }
  }
  // It goes with the page it was opened on, and with its member: a session that only expired keeps it
  // behind the dialog, a sign-out or another member takes it away.
  const elsewhere = sheet !== undefined && sheet.pathname !== location.pathname
  const handedOver =
    sheet !== undefined &&
    (session.status === 'visitor' || (member !== undefined && member !== sheet.owner))
  if (elsewhere || handedOver) setSheet(undefined)

  // The wish has been heard: it leaves the address, so that coming back there does not open it again.
  const wished = member !== undefined && intent.recipeId !== undefined
  useEffect(() => {
    if (wished) void navigate(intent.path, { replace: true })
  }, [wished, intent.path, navigate])

  // What reopened it is taken up once, and said.
  const resumed = sheet?.resume
  useEffect(() => {
    if (resumed === undefined || member === undefined) return
    if (readSheetResume(member) === undefined) return
    clearSheetResume(member)
    if (resumed.refused) toasts.success(strings.reconnected.box)
    else if (resumed.form !== undefined) toasts.success(strings.reconnected.form)
  }, [resumed, member, toasts])

  const settle = useCallback(() => {
    if (!changed.current) return
    changed.current = false
    const left = [...removed.current.values()]
    removed.current.clear()
    settleListChanges(queryClient, left)
  }, [queryClient])

  useEffect(() => {
    openRef.current = open
    // Closed by leaving the page rather than by itself: what it changed is read again all the same.
    if (!open) settle()
  }, [open, settle])

  const sheetOpen = useCallback(() => openRef.current, [])

  const openSheet = useCallback<OpenAddToList>(
    (recipe, opener) => {
      if (session.status !== 'member') {
        logger.info('A visitor asked to file a recipe')
        void navigate(loginPath(withIntent(here, recipe.id)))
        return
      }
      logger.debug('Opening « Ajouter à une liste »')
      setAnnouncement('')
      setSheet({
        recipeId: recipe.id,
        title: recipe.title,
        opener,
        pathname: location.pathname,
        owner: session.userId,
        resume: undefined,
      })
    },
    [session, navigate, here, location.pathname],
  )

  function close(recipeTitle: string) {
    if (sheet === undefined) return
    const listId = listIdOf(location.pathname)
    const leftHere = listId !== undefined && removed.current.has(listId)
    focusTarget.current = focusAfterSheet(sheet.opener, sheet.recipeId, leftHere)
    openRef.current = false
    setSheet(undefined)
    settle()
    if (!leftHere) return
    const list = queryClient.getQueryData<RecipeList>(listKeys.detail(listId))
    if (list !== undefined) {
      setAnnouncement(listsWords.leftList(recipeTitle, list.name, list.recipeCount))
    }
  }

  const goneId = sheet?.recipeId
  const onRecipeGone = useCallback(() => {
    if (goneId === undefined) return
    logger.warn('The recipe to file is not there any more')
    setSheet(undefined)
    rereadGoneRecipe(queryClient, goneId)
    // Its own page says it itself.
    if (location.pathname !== paths.recipe(goneId)) toasts.info(strings.recipeGone)
  }, [goneId, queryClient, location.pathname, toasts])

  return (
    <AddToListContext value={openSheet}>
      {children}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {sheet !== undefined && (
        <AddToListSheet
          key={sheet.recipeId}
          recipeId={sheet.recipeId}
          title={sheet.title}
          resume={sheet.resume}
          sheetOpen={sheetOpen}
          closingFocus={() => focusTarget.current}
          onChange={(entry, holds) => {
            changed.current = true
            if (holds) removed.current.delete(entry.listId)
            else removed.current.set(entry.listId, entry)
          }}
          onClose={close}
          onRecipeGone={onRecipeGone}
        />
      )}
    </AddToListContext>
  )
}
