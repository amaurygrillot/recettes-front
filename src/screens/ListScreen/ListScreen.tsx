import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { rereadLists, useList, useListCover, type RecipeList } from '../../api/lists'
import { failureIllustration } from '../../app/failureIllustration'
import { wantsTitleFocus } from '../../app/focusTitle'
import { ListFormDialog } from '../../app/ListFormDialog/ListFormDialog'
import { useListFormState } from '../../app/ListFormDialog/useListFormState'
import { paths } from '../../app/paths'
import { useToasts } from '../../app/useToasts'
import { useCreateButtonMode } from '../../app/createButtonMode'
import { shownRecipes } from '../../app/useRecipeFeed'
import { Button } from '../../components/Button/Button'
import { DeleteListDialog } from '../../components/DeleteListDialog/DeleteListDialog'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { DESKTOP_QUERY } from '../../lib/breakpoints'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { BackToLists } from './components/BackToLists'
import { ListButtons, ListMenu } from './components/ListActions'
import { EmptyList } from './components/EmptyList'
import { ListContent } from './components/ListContent'
import { ListHeader, type Banner } from './components/ListHeader'
import { ManageBanner } from './components/ManageBanner'
import { RemoveButton } from './components/RemoveButton'
import { strings } from './strings'
import { useListDeletion } from './useListDeletion'
import { useListSearch } from './useListSearch'
import { useManageMode } from './useManageMode'
import { useRecipeRemoval } from './useRecipeRemoval'

function bannerOf(cover: ReturnType<typeof useListCover>): Banner {
  if (cover.status === 'ready') return cover
  return cover.status === 'loading' ? { status: 'loading' } : { status: 'none' }
}

const PAGE = 'flex flex-col gap-4 pt-4 pb-8 tablet:pt-7'

/** The way back, which works already, beside the placeholders of the name and the count. */
function Loading() {
  return (
    <div className="flex items-center gap-2.5 desktop:flex-col desktop:items-stretch">
      <BackToLists />
      <div className="min-w-0 flex-1">
        <LoadingRegion label={strings.loading}>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7.5 w-7/10 rounded-s" />
            <Skeleton className="h-4.5 w-1/3 rounded-s" />
          </div>
        </LoadingRegion>
      </div>
    </div>
  )
}

interface OpenListProps {
  list: RecipeList
  titleFocus: boolean
  /** Reads the list again; the same from one render to the next. */
  reread: () => unknown
}

/** A list that has arrived: its header and its recipes, which can be searched, sorted and taken out. */
function OpenList({ list, titleFocus, reread }: OpenListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const navigate = useNavigate()
  const toasts = useToasts()
  const titleRef = useFocusOnMount<HTMLHeadingElement>(titleFocus)
  const { form, open, close } = useListFormState({ kind: 'edit', listId: list.id })
  const deletion = useListDeletion(list)
  const cover = bannerOf(useListCover(list, 'full'))
  const search = useListSearch(list, reread)
  const manage = useManageMode(titleRef, !search.empty, shownRecipes(search.feed))
  const removal = useRecipeRemoval(list, {
    onSending: manage.expectRemoval,
    onFailed: manage.forgetRemoval,
    onRemoved: (remaining) => {
      if (remaining === 0) manage.end()
    },
    onPuttingBack: manage.holdFocus,
    onReturned: manage.expectReturn,
  })
  // While the list is managed the « + » would cover the « Retirer » buttons and the notification.
  useCreateButtonMode(manage.managing ? 'hidden' : 'round')
  // The button that opened the form or the dialog: both give the focus back to it when they close.
  const [opener, setOpener] = useState<HTMLElement | null>(null)
  const actions = {
    startRef: manage.startRef,
    onManage: list.recipeCount > 0 ? manage.start : undefined,
    onEdit: (button: HTMLElement | null) => {
      setOpener(button)
      open()
    },
    onDelete: (button: HTMLElement | null) => {
      setOpener(button)
      deletion.ask()
    },
  }
  function headerActions() {
    if (manage.managing) {
      return (
        <Button ref={manage.doneRef} size="medium" onClick={manage.leave}>
          {strings.manage.done}
        </Button>
      )
    }
    return desktop ? <ListButtons {...actions} /> : <ListMenu {...actions} />
  }

  return (
    <>
      <ListHeader
        name={list.name}
        emoji={list.emoji}
        recipeCount={list.recipeCount}
        // The photo steps aside while the list is managed: « Terminé » has to stay in sight.
        banner={manage.managing ? { status: 'none' } : cover}
        titleRef={titleRef}
        back={(onPhoto) => <BackToLists onPhoto={onPhoto} />}
        actions={headerActions()}
        wideActions={manage.managing}
      />
      {manage.managing && <ManageBanner />}
      {search.empty ? (
        <EmptyList />
      ) : (
        <ListContent
          list={list}
          search={search}
          onClearing={manage.holdFocus}
          below={
            manage.managing
              ? (recipe) => (
                  <RemoveButton
                    recipe={recipe.title}
                    busy={removal.removing.has(recipe.id)}
                    buttonRef={manage.register(recipe.id)}
                    onRemove={() => {
                      removal.remove(recipe)
                    }}
                  />
                )
              : undefined
          }
        />
      )}
      <p role="status" className="sr-only">
        {removal.announcement}
      </p>
      <DeleteListDialog
        open={deletion.asking}
        listName={list.name}
        busy={deletion.busy}
        onCancel={deletion.cancel}
        onConfirm={deletion.confirm}
        returnFocusTo={opener}
      />
      {form !== undefined && (
        <ListFormDialog
          edited={list}
          resumed={form.resumed}
          returnFocusTo={opener}
          fallbackFocusRef={titleRef}
          onClose={close}
          onSaved={close}
          onGone={() => {
            close()
            toasts.success(strings.gone)
            void navigate(paths.myLists, { replace: true })
          }}
        />
      )}
    </>
  )
}

/**
 * `/mes-listes/:id`: one list. It is a page of its own and not a tab (the « Mes recettes » tab stays lit).
 * Its header, with the photo as a banner when it has one, its menu and its recipes; a list that does not exist
 * (or is someone else's: the back end answers the same) says so.
 */
export function ListScreen() {
  const { id = '' } = useParams()
  const list = useList(id)
  const titleFocus = wantsTitleFocus(useLocation().state)
  const retry = () => void list.refetch()
  const failure = list.error?.failure
  const queryClient = useQueryClient()
  const gone = failure?.kind === 'not-found'

  // « Mes listes » may still show it.
  useEffect(() => {
    if (gone) rereadLists(queryClient)
  }, [gone, queryClient])

  // A list already shown stays (with the form open on it) when reading it again fails; only a list that is
  // gone takes it away.
  if (list.data !== undefined && !gone) {
    return (
      <main className={PAGE}>
        <OpenList
          key={list.data.id}
          list={list.data}
          titleFocus={titleFocus}
          reread={list.refetch}
        />
      </main>
    )
  }
  if (failure === undefined) {
    return (
      <main className={PAGE}>
        <Loading />
      </main>
    )
  }
  const network = failure.kind === 'network'
  return (
    <main className={PAGE}>
      <BackToLists />
      {gone ? (
        <EmptyState
          headingLevel={1}
          illustration={<Mascot mood="lost" size="xl" />}
          title={strings.notFound.title}
          description={strings.notFound.description}
        >
          <LinkButton to={paths.myLists} fullWidth>
            {strings.notFound.action}
          </LinkButton>
        </EmptyState>
      ) : (
        <ErrorState
          headingLevel={1}
          size="compact"
          outline="dashed"
          title={network ? strings.failure.network.title : strings.failure.other.title}
          description={
            network ? strings.failure.network.description : strings.failure.other.description
          }
          illustration={failureIllustration(failure)}
        >
          <Button icon="refresh" fullWidth onClick={retry}>
            {strings.retry}
          </Button>
        </ErrorState>
      )}
    </main>
  )
}
