import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useLists, type RecipeList } from '../../api/lists'
import { failureIllustration } from '../../app/failureIllustration'
import { FOCUS_TITLE_STATE, wantsTitleFocus } from '../../app/focusTitle'
import { failedPhotoOf, handOverFailedPhoto } from '../../app/ListFormDialog/failedPhoto'
import { ListFormDialog } from '../../app/ListFormDialog/ListFormDialog'
import { MAX_LISTS } from '../../app/listsWords'
import { strings as formStrings } from '../../app/ListFormDialog/strings'
import { useListFormState } from '../../app/ListFormDialog/useListFormState'
import { paths } from '../../app/paths'
import { useSessionNotice } from '../../app/useSessionNotice'
import { useToasts } from '../../app/useToasts'
import { Button } from '../../components/Button/Button'
import { CarnetSegments } from '../../components/CarnetSegments/CarnetSegments'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { TABLET_QUERY } from '../../lib/breakpoints'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { ListTileLink } from './components/ListTileLink'
import { strings } from './strings'

const GRID =
  'grid grid-cols-2 gap-2.5 phone:gap-3 tablet:grid-cols-3 tablet:gap-6 desktop:grid-cols-4'

function TilePlaceholders() {
  return (
    <ul className={GRID}>
      {Array.from({ length: 6 }, (_unused, position) => (
        <li key={position}>
          <Skeleton className="aspect-square w-full rounded-xl" />
        </li>
      ))}
    </ul>
  )
}

function Lists({ lists }: { lists: readonly RecipeList[] }) {
  return (
    <ul className={GRID}>
      {lists.map((list) => (
        <li key={list.id}>
          <ListTileLink list={list} />
        </li>
      ))}
    </ul>
  )
}

/**
 * « Mes listes »: the second segment of the carnet. The member's lists as tiles, sorted by name by the server
 * (at most 50, so all of them are shown: nothing to search, no sort). « Nouvelle liste » opens the form and,
 * once created, the new list is opened. With 50 lists the button gives way to the sentence that says why.
 */
export function ListsScreen() {
  const lists = useLists()
  const navigate = useNavigate()
  const { form, open, close } = useListFormState({ kind: 'create' })
  const toasts = useToasts()
  /** The tile the focus goes to when the sheet closes on a list just made. */
  const newTile = useRef<string | undefined>(undefined)
  // A session that ended while the photo of a list just made was on its way: the list exists, it is opened.
  const resumedId = form?.resumed?.listId
  const madeId = form?.resumed?.photo === 'created' ? resumedId : undefined
  useEffect(() => {
    if (madeId === undefined) return
    void navigate(paths.list(madeId), { replace: true, state: FOCUS_TITLE_STATE })
  }, [madeId, navigate])
  // After a deletion, the focus is on the page's title.
  const titleRef = useFocusOnMount<HTMLHeadingElement>(wantsTitleFocus(useLocation().state))
  const wide = useMediaQuery(TABLET_QUERY)
  useSessionNotice(form === undefined ? 'lists' : undefined)

  const data = lists.data
  // The form had already made its list (a send given up): it comes back as that list's, never as
  // « Nouvelle liste », which would make it a second time.
  const listed = data?.find(({ id }) => id === resumedId)
  // Kept once found: a list deleted elsewhere meanwhile is the form's to say, which stays open for it.
  const [seen, setSeen] = useState<RecipeList | undefined>(undefined)
  if (listed !== undefined && seen === undefined) setSeen(listed)
  const resumedList = listed ?? (seen?.id === resumedId ? seen : undefined)
  const formReady = form !== undefined && madeId === undefined && resumedId === resumedList?.id
  const full = data !== undefined && data.length >= MAX_LISTS
  const empty = data?.length === 0

  // One button: above the tiles on a phone, at the end of the title's row from a tablet.
  const newList = data !== undefined && !empty && !full && (
    <Button
      variant="secondary"
      size={wide ? 'medium' : 'large'}
      icon="plus"
      fullWidth={!wide}
      onClick={open}
    >
      {strings.newList}
    </Button>
  )

  return (
    <main className="flex flex-col pb-8">
      {/* On a phone the title and the segments stay at the top, as on « Mes recettes ». */}
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2.5 bg-paper-100 px-4 pt-4 shadow-paper tablet:static tablet:mx-0 tablet:flex-row tablet:flex-wrap tablet:items-center tablet:gap-2.5 tablet:bg-transparent tablet:px-0 tablet:pt-7 tablet:shadow-none desktop:gap-6">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="font-title text-page-title text-ink-900 outline-none tablet:text-carnet-title desktop:text-carnet-title-lg"
        >
          {strings.title}
        </h1>
        <CarnetSegments current="lists" recipesPath={paths.myRecipes} listsPath={paths.myLists} />
        {wide && newList && <div className="ml-auto">{newList}</div>}
      </div>
      <div className="flex flex-col gap-3 pt-3.5 tablet:gap-4 tablet:pt-5.5 desktop:pt-6">
        {!wide && newList}
        {full && (
          <p className="rounded-l border-2 border-ink-900 bg-butter-100 px-4 py-3.5 text-body text-ink-900">
            {formStrings.problems.limit}
          </p>
        )}
        {lists.status === 'pending' && (
          <LoadingRegion label={strings.loading}>
            <TilePlaceholders />
          </LoadingRegion>
        )}
        {lists.isError && data === undefined && (
          <ErrorState
            size="compact"
            outline="dashed"
            title={
              lists.error.failure.kind === 'network'
                ? strings.failure.network.title
                : strings.failure.other.title
            }
            description={
              lists.error.failure.kind === 'network'
                ? strings.failure.network.description
                : strings.failure.other.description
            }
            illustration={failureIllustration(lists.error.failure, 'large')}
          >
            <Button icon="refresh" fullWidth onClick={() => void lists.refetch()}>
              {strings.failure.retry}
            </Button>
          </ErrorState>
        )}
        {empty && (
          <EmptyState
            size="compact"
            illustration={<Mascot mood="happy" size="large" />}
            title={strings.empty.title}
            description={strings.empty.description}
          >
            <Button icon="plus" fullWidth onClick={open}>
              {strings.empty.create}
            </Button>
          </EmptyState>
        )}
        {data !== undefined && !empty && <Lists lists={data} />}
      </div>
      {formReady && (
        <ListFormDialog
          edited={resumedList}
          resumed={form.resumed}
          fallbackFocusRef={titleRef}
          closingFocus={() =>
            newTile.current === undefined
              ? null
              : document.querySelector<HTMLElement>(`a[href="${paths.list(newTile.current)}"]`)
          }
          onClose={close}
          onPhotoRefused={(list, file, problem) => {
            close()
            handOverFailedPhoto(list.id, failedPhotoOf(file, problem))
            void navigate(paths.list(list.id), { state: FOCUS_TITLE_STATE })
          }}
          onCreatedWithoutPhoto={(list, read) => {
            newTile.current = list.id
            close()
            void read.then((current) => {
              // The send may have arrived all the same: then there is nothing to say.
              if ((current?.coverVersion ?? null) === null) {
                toasts.info(formStrings.photo.createdWithout(list.name))
              }
            })
          }}
          onSaved={(list) => {
            close()
            void navigate(paths.list(list.id), { state: FOCUS_TITLE_STATE })
          }}
          onGone={close}
        />
      )}
    </main>
  )
}
