import { useLocation, useNavigate } from 'react-router'
import { useLists, type RecipeList } from '../../api/lists'
import { failureIllustration } from '../../app/failureIllustration'
import { FOCUS_TITLE_STATE, wantsTitleFocus } from '../../app/focusTitle'
import { ListFormDialog } from '../../app/ListFormDialog/ListFormDialog'
import { strings as formStrings } from '../../app/ListFormDialog/strings'
import { useListFormState } from '../../app/ListFormDialog/useListFormState'
import { paths } from '../../app/paths'
import { useSessionNotice } from '../../app/useSessionNotice'
import { Button } from '../../components/Button/Button'
import { CarnetSegments } from '../../components/CarnetSegments/CarnetSegments'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { ListTileLink } from './components/ListTileLink'
import { MAX_LISTS, strings } from './strings'

const GRID =
  'grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-4 desktop:grid-cols-4 desktop:gap-5'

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
  // After a deletion, the focus is on the page's title.
  const titleRef = useFocusOnMount<HTMLHeadingElement>()
  const focusTitle = wantsTitleFocus(useLocation().state)
  useSessionNotice(form === undefined ? 'lists' : undefined)

  const data = lists.data
  const full = data !== undefined && data.length >= MAX_LISTS
  const empty = data?.length === 0

  return (
    <main className="flex flex-col gap-4 pt-5 pb-8 tablet:pt-7">
      <div className="flex flex-col gap-3.5 tablet:flex-row tablet:flex-wrap tablet:items-center tablet:gap-x-6">
        <h1
          ref={focusTitle ? titleRef : undefined}
          tabIndex={-1}
          className="font-title text-page-title text-ink-900 outline-none tablet:text-page-title-lg"
        >
          {strings.title}
        </h1>
        <CarnetSegments current="lists" recipesPath={paths.myRecipes} listsPath={paths.myLists} />
        {data !== undefined && !empty && !full && (
          <div className="tablet:ml-auto">
            <Button variant="secondary" icon="plus" fullWidth onClick={open}>
              {strings.newList}
            </Button>
          </div>
        )}
      </div>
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
          illustration={failureIllustration(lists.error.failure)}
        >
          <Button variant="secondary" icon="refresh" fullWidth onClick={() => void lists.refetch()}>
            {strings.failure.retry}
          </Button>
        </ErrorState>
      )}
      {empty && (
        <EmptyState
          size="compact"
          illustration={<Mascot mood="happy" size="xl" />}
          title={strings.empty.title}
          description={strings.empty.description}
        >
          <Button icon="plus" fullWidth onClick={open}>
            {strings.empty.create}
          </Button>
        </EmptyState>
      )}
      {data !== undefined && !empty && <Lists lists={data} />}
      {form !== undefined && (
        <ListFormDialog
          edited={undefined}
          resumed={form.resumed}
          onClose={close}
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
