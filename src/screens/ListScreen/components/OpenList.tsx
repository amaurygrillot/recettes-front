import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useListCover, type RecipeList } from '../../../api/lists'
import { useCreateButtonMode } from '../../../app/createButtonMode'
import { ListFormDialog } from '../../../app/ListFormDialog/ListFormDialog'
import { useListFormState } from '../../../app/ListFormDialog/useListFormState'
import { paths } from '../../../app/paths'
import { shownRecipes } from '../../../app/useRecipeFeed'
import { useToasts } from '../../../app/useToasts'
import { Button } from '../../../components/Button/Button'
import { DeleteListDialog } from '../../../components/DeleteListDialog/DeleteListDialog'
import { DESKTOP_QUERY } from '../../../lib/breakpoints'
import { useFocusOnMount } from '../../../lib/useFocusOnMount'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { strings } from '../strings'
import { useFailedPhotoNotice } from '../useFailedPhotoNotice'
import { useListDeletion } from '../useListDeletion'
import { useListSearch } from '../useListSearch'
import { useManageMode } from '../useManageMode'
import { useRecipeRemoval } from '../useRecipeRemoval'
import { BackToLists } from './BackToLists'
import { EmptyList } from './EmptyList'
import { ListButtons, ListMenu } from './ListActions'
import { ListContent } from './ListContent'
import { ListHeader, type Banner } from './ListHeader'
import { ManageBanner } from './ManageBanner'
import { RemoveButton } from './RemoveButton'

function bannerOf(cover: ReturnType<typeof useListCover>): Banner {
  if (cover.status === 'ready') return cover
  return cover.status === 'loading' ? { status: 'loading' } : { status: 'none' }
}

export interface OpenListProps {
  list: RecipeList
  titleFocus: boolean
  /** Reads the list again; the same from one render to the next. */
  reread: () => unknown
  /** A sheet is open over the page: its recipes are not read again meanwhile. */
  held: boolean
}

/** A list that has arrived: its header and its recipes, which can be searched, sorted and taken out. */
export function OpenList({ list, titleFocus, reread, held }: OpenListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const navigate = useNavigate()
  const toasts = useToasts()
  const titleRef = useFocusOnMount<HTMLHeadingElement>(titleFocus)
  const { form, open, close } = useListFormState({ kind: 'edit', listId: list.id })
  // A photo that did not go with the list just made: « Choisir une autre photo » opens the form.
  useFailedPhotoNotice(list, open)
  const deletion = useListDeletion(list)
  const cover = bannerOf(useListCover(list, 'full'))
  const search = useListSearch(list, reread, held)
  const manage = useManageMode(titleRef, !search.empty, shownRecipes(search.feed))
  const removal = useRecipeRemoval(list, {
    onSending: manage.expectRemoval,
    onFailed: manage.forgetRemoval,
    onRetrying: manage.focusRetried,
    onRemoved: (remaining) => {
      if (remaining === 0) manage.end()
    },
    onPuttingBack: manage.holdFocus,
    onReturned: manage.expectReturn,
  })
  // The « + » would cover the « Retirer » buttons and the notification while the list is managed, and the
  // button of a search that found nothing or failed.
  const { status } = search.feed
  const nothingShown = status === 'failed' || (status === 'empty' && search.narrowed)
  useCreateButtonMode(manage.managing || nothingShown ? 'hidden' : 'round')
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
      {/* Room to bring the last « Retirer » above the notification and the tabs. */}
      {manage.managing && <div aria-hidden="true" className="h-56 desktop:h-44" />}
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
            toasts.info(strings.gone)
            void navigate(paths.myLists, { replace: true })
          }}
        />
      )}
    </>
  )
}
