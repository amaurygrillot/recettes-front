import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router'
import { blockingFailure } from '../../api/blockingFailure'
import { rereadLists, useList } from '../../api/lists'
import { failureIllustration } from '../../app/failureIllustration'
import { wantsTitleFocus } from '../../app/focusTitle'
import { paths } from '../../app/paths'
import { Button } from '../../components/Button/Button'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { ErrorState } from '../../components/ErrorState/ErrorState'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Mascot } from '../../components/Mascot/Mascot'
import { RecipeCardSkeletons } from '../../components/RecipeCard/RecipeCardSkeletons'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { BackToLists } from './components/BackToLists'
import { OpenList } from './components/OpenList'
import { strings } from './strings'

const PAGE = 'flex flex-col gap-4 pt-4 pb-8 tablet:pt-7'

/**
 * The way back, which works already, beside the placeholders of the name and the count; under them those of
 * a phone's field and of the cards (L8). Not the photo: whether there is one is not known yet.
 */
function Loading() {
  return (
    <>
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
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="tablet:hidden">
          <Skeleton className="h-14 rounded-pill" />
        </div>
        <RecipeCardSkeletons />
      </div>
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
  const failure = blockingFailure(list)
  const queryClient = useQueryClient()
  const gone = failure?.kind === 'not-found'

  // « Mes listes » may still show it.
  useEffect(() => {
    if (gone) rereadLists(queryClient)
  }, [gone, queryClient])

  // A list already shown stays (with the form open on it) when reading it again fails.
  if (list.data !== undefined && failure === undefined) {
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
          illustration={<Mascot mood="lost" size="large" />}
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
          illustration={failureIllustration(failure, 'large')}
        >
          <Button icon="refresh" fullWidth onClick={retry}>
            {strings.retry}
          </Button>
        </ErrorState>
      )}
    </main>
  )
}
