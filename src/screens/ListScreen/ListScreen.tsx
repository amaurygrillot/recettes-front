import { useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useList, useListCover, type RecipeList } from '../../api/lists'
import { failureIllustration } from '../../app/failureIllustration'
import { wantsTitleFocus } from '../../app/focusTitle'
import { ListFormDialog } from '../../app/ListFormDialog/ListFormDialog'
import { useListFormState } from '../../app/ListFormDialog/useListFormState'
import { paths } from '../../app/paths'
import { useGoBack } from '../../app/useGoBack'
import { useSessionNotice } from '../../app/useSessionNotice'
import { useToasts } from '../../app/useToasts'
import { Button } from '../../components/Button/Button'
import { DeleteListDialog } from '../../components/DeleteListDialog/DeleteListDialog'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { IconButton } from '../../components/IconButton/IconButton'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { DESKTOP_QUERY } from '../../lib/breakpoints'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { ListButtons, ListMenu } from './components/ListActions'
import { ListHeader, type Banner } from './components/ListHeader'
import { strings } from './strings'
import { useListDeletion } from './useListDeletion'

function bannerOf(cover: ReturnType<typeof useListCover>): Banner {
  if (cover.status === 'ready') return cover
  return cover.status === 'loading' ? { status: 'loading' } : { status: 'none' }
}

function Loading() {
  return (
    <LoadingRegion label={strings.loading}>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-14 rounded-full" />
        <Skeleton className="h-10 w-3/4 rounded-m" />
      </div>
    </LoadingRegion>
  )
}

interface OpenListProps {
  list: RecipeList
  titleFocus: boolean
}

/** A list that has arrived: its header and, from the next part of the lists, its recipes. */
function OpenList({ list, titleFocus }: OpenListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const goBack = useGoBack(paths.myLists)
  const navigate = useNavigate()
  const toasts = useToasts()
  const openerRef = useRef<HTMLButtonElement>(null)
  const titleRef = useFocusOnMount<HTMLHeadingElement>()
  const { form, open, close } = useListFormState({ kind: 'edit', listId: list.id })
  // The button that opened the form or the dialog, kept as it opens (a ref is not read while rendering):
  // both give the focus back to it when they close.
  const [opener, setOpener] = useState<HTMLElement | null>(null)
  const edit = () => {
    setOpener(openerRef.current)
    open()
  }
  const askDeletion = () => {
    setOpener(openerRef.current)
    deletion.ask()
  }
  const deletion = useListDeletion(list)
  const banner = bannerOf(useListCover(list, 'full'))
  useSessionNotice(form === undefined ? undefined : 'list-form')

  const actions = { onEdit: edit, onDelete: askDeletion, openerRef }
  return (
    <>
      <ListHeader
        name={list.name}
        emoji={list.emoji}
        recipeCount={list.recipeCount}
        banner={banner}
        titleRef={titleFocus ? titleRef : undefined}
        back={
          desktop ? (
            <Button
              variant="quiet"
              size="medium"
              icon="chevron-left"
              aria-label={strings.back}
              onClick={goBack}
            >
              {strings.backDesktop}
            </Button>
          ) : (
            <IconButton label={strings.back} icon="chevron-left" variant="round" onClick={goBack} />
          )
        }
        actions={desktop ? <ListButtons {...actions} /> : <ListMenu {...actions} />}
      />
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
 * Its header, with the photo as a banner when it has one, and its menu; a list that does not exist (or is
 * someone else's: the back end answers the same) says so. The recipes of the list come with the next part.
 */
export function ListScreen() {
  const { id = '' } = useParams()
  const list = useList(id)
  const goBack = useGoBack(paths.myLists)
  const titleFocus = wantsTitleFocus(useLocation().state)
  const retry = () => void list.refetch()

  if (list.status === 'pending') {
    return (
      <main className="flex flex-col gap-4 pt-5 pb-8 tablet:pt-7">
        <IconButton label={strings.back} icon="chevron-left" variant="round" onClick={goBack} />
        <Loading />
      </main>
    )
  }
  if (list.status === 'error') {
    const { failure } = list.error
    const gone = failure.kind === 'not-found'
    const network = failure.kind === 'network'
    return (
      <main className="flex flex-col gap-4 pt-5 pb-8 tablet:pt-7">
        <IconButton label={strings.back} icon="chevron-left" variant="round" onClick={goBack} />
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
            title={network ? strings.failure.network.title : strings.failure.other.title}
            description={
              network ? strings.failure.network.description : strings.failure.other.description
            }
            illustration={failureIllustration(failure)}
          >
            <Button variant="secondary" icon="refresh" fullWidth onClick={retry}>
              {strings.retry}
            </Button>
          </ErrorState>
        )}
      </main>
    )
  }
  return (
    <main className="flex flex-col gap-4 pt-5 pb-8 tablet:pt-7">
      <OpenList list={list.data} titleFocus={titleFocus} />
    </main>
  )
}
