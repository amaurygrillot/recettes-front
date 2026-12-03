import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { readListNow, settleListChanges, type ListEntry } from '../../api/lists'
import { rereadGoneRecipe } from '../../api/recipes'
import { getSession, useSession } from '../../api/session'
import { logger } from '../../lib/logger'
import { listsWords } from '../listsWords'
import { listIdOf, loginPath, paths } from '../paths'
import { useToasts } from '../useToasts'
import { AddToListSheet } from './AddToListSheet'
import { focusAfterSheet } from './focusAfterSheet'
import { intentOf, withIntent } from './intent'
import { clearSheetResume, readSheetResume, saveSheetResume, type SheetResume } from './sheetResume'
import { strings } from './strings'
import { AddToListContext, SheetOpenContext, type OpenAddToList } from './useAddToList'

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
  /** What is said once the sheet has closed: to this member, on this page, and to nobody else. */
  const [said, setSaid] = useState<{ words: string; owner: string; pathname: string }>()
  const open = sheet !== undefined
  /** Changes still on their way when the sheet closed: the page under it waits for them too. */
  const [awaited, setAwaited] = useState(0)
  const answered = () => {
    setAwaited((count) => Math.max(0, count - 1))
  }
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

  if (said !== undefined && (said.owner !== member || said.pathname !== location.pathname)) {
    setSaid(undefined)
  }
  // Where the person is now, for an answer that comes after the sheet it was asked from.
  const pathnameRef = useRef(location.pathname)
  const pageRef = useRef(`${location.pathname}${location.search}`)
  useEffect(() => {
    pathnameRef.current = location.pathname
    pageRef.current = `${location.pathname}${location.search}`
  }, [location.pathname, location.search])

  // What a lost session kept is for the page it was on: arriving anywhere else drops it.
  useEffect(() => {
    if (member === undefined || location.pathname === paths.login) return
    const kept = readSheetResume(member)
    if (kept !== undefined && kept.path !== `${location.pathname}${location.search}`) {
      clearSheetResume(member)
    }
  }, [member, location.pathname, location.search])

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
    // Closed by leaving the page rather than by itself: what it changed is read again all the same.
    if (!open) settle()
  }, [open, settle])

  const openSheet = useCallback<OpenAddToList>(
    (recipe, opener) => {
      if (session.status !== 'member') {
        logger.info('A visitor asked to file a recipe')
        void navigate(loginPath(withIntent(here, recipe.id)))
        return
      }
      logger.debug('Opening « Ajouter à une liste »')
      setSaid(undefined)
      toldGone.current = undefined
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

  function close(recipeTitle: string, pending: ReadonlySet<string>) {
    if (sheet === undefined) return
    // A list with a change still on its way is judged when it is answered.
    pending.forEach((listId) => removed.current.delete(listId))
    setAwaited((count) => count + pending.size)
    const listId = listIdOf(location.pathname)
    const leftHere = listId !== undefined && removed.current.has(listId)
    focusTarget.current = focusAfterSheet(sheet.opener, sheet.recipeId, leftHere)
    setSheet(undefined)
    settle()
    if (leftHere) void sayLeft(listId, recipeTitle, sheet.owner, location.pathname)
  }

  /** A card has left the list on show: said with what is left, as the back end counts it. */
  async function sayLeft(listId: string, recipeTitle: string, owner: string, pathname: string) {
    const list = await readListNow(queryClient, listId)
    if (list === undefined || !stillTheirs(owner)) return
    setSaid({
      words: listsWords.leftList(recipeTitle, list.name, list.recipeCount),
      owner,
      pathname,
    })
  }

  /** Whether the member who asked is still the one signed in. */
  function stillTheirs(owner: string) {
    const current = getSession()
    return current.status === 'member' && current.userId === owner
  }

  /** A removal answered after its sheet had closed: the page catches up now, as it would have then. */
  function settleLate(entry: ListEntry, holds: boolean, recipeTitle: string, owner: string) {
    if (!stillTheirs(owner)) return
    const pathname = pathnameRef.current
    const leftHere = !holds && listIdOf(pathname) === entry.listId
    // The focus moves on only if it is still on the card that leaves, or nowhere.
    const active = document.activeElement
    const onTheCard =
      active === document.body ||
      (active instanceof HTMLElement && active.dataset.addToList === entry.recipeId)
    const next = leftHere && onTheCard ? focusAfterSheet(null, entry.recipeId, true) : null
    settleListChanges(queryClient, holds ? [] : [entry])
    next?.focus()
    if (leftHere) void sayLeft(entry.listId, recipeTitle, owner, pathname)
  }

  /** The recipe already said to be gone: the box and the rows can both find it out. */
  const toldGone = useRef<string | undefined>(undefined)

  function onRecipeGone(recipeId: string, late: boolean) {
    if (toldGone.current === recipeId) return
    toldGone.current = recipeId
    logger.warn('The recipe to file is not there any more')
    // Only its own sheet closes with it: another may be open by now.
    if (!late) setSheet(undefined)
    rereadGoneRecipe(queryClient, recipeId)
    // Its own page says it itself.
    if (pathnameRef.current !== paths.recipe(recipeId)) toasts.info(strings.recipeGone)
  }

  return (
    <AddToListContext value={openSheet}>
      <SheetOpenContext value={open || awaited > 0}>{children}</SheetOpenContext>
      <p role="status" className="sr-only">
        {said?.words}
      </p>
      {sheet !== undefined && (
        <AddToListSheet
          key={sheet.recipeId}
          recipeId={sheet.recipeId}
          title={sheet.title}
          resume={sheet.resume}
          closingFocus={() => focusTarget.current}
          onChange={(entry, holds, late) => {
            if (late !== undefined) {
              answered()
              settleLate(entry, holds, late.recipeTitle, sheet.owner)
              return
            }
            changed.current = true
            if (holds) removed.current.delete(entry.listId)
            else removed.current.set(entry.listId, entry)
          }}
          onLateFailure={(words) => {
            answered()
            if (stillTheirs(sheet.owner)) toasts.failure({ message: words })
          }}
          onLateRefusal={(recipeTitle) => {
            answered()
            // The session dialog takes over; back on the page, the sheet opens and says it.
            saveSheetResume(sheet.owner, {
              path: pageRef.current,
              recipeId: sheet.recipeId,
              title: recipeTitle,
              refused: true,
            })
          }}
          onClose={close}
          onRecipeGone={(late) => {
            if (late) answered()
            onRecipeGone(sheet.recipeId, late)
          }}
        />
      )}
    </AddToListContext>
  )
}
