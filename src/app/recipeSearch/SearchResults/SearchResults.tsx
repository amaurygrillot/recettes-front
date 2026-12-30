import type { ReactNode } from 'react'
import type { ApiFailure } from '../../../api/failure'
import { Button } from '../../../components/Button/Button'
import { ErrorState } from '../../../components/ErrorState/ErrorState'
import { FeedGrid } from '../../../components/FeedGrid/FeedGrid'
import { LoadingRegion } from '../../../components/LoadingRegion/LoadingRegion'
import { LoadMore } from '../../../components/LoadMore/LoadMore'
import { RecipeCard } from '../../../components/RecipeCard/RecipeCard'
import type { MascotSize } from '../../../components/Mascot/Mascot'
import { RecipeCardSkeletons } from '../../../components/RecipeCard/RecipeCardSkeletons'
import { UnavailableRecipe } from '../../../components/UnavailableRecipe/UnavailableRecipe'
import { ListableRecipeCard } from '../../addToList/ListableRecipeCard'
import { failureIllustration } from '../../failureIllustration'
import { feedFailureText } from '../../failureMessage'
import { isUnavailable, type RecipeEntry } from '../../recipeCards'
import type { RecipeFeed } from '../../useRecipeFeed'
import { strings } from '../strings'

export interface SearchResultsProps {
  feed: RecipeFeed
  /** What shows when nothing was found: each page says it in its own words. */
  empty: ReactNode
  /** What a failure says, in place of the search's own words. */
  failureText?: ((failure: ApiFailure) => { title: string; description: string }) | undefined
  /** The frame of the failure: the lists draw it dashed. */
  failureOutline?: 'solid' | 'dashed' | undefined
  /** The size of the mascot of a lost connection: the lists draw her smaller. */
  failureMascot?: MascotSize | undefined
  /** What goes under a card, outside its link (« Retirer » while a list is managed). */
  below?: ((recipe: RecipeEntry) => ReactNode) | undefined
  /** 3 beside the filters' column of a desktop, 4 otherwise. */
  desktopColumns: 3 | 4
}

/** The answer of a search, in whichever state it is: loading, failed, nothing found, or listed. */
export function SearchResults({
  feed,
  empty,
  failureText = feedFailureText,
  failureOutline,
  failureMascot,
  below,
  desktopColumns,
}: SearchResultsProps) {
  switch (feed.status) {
    case 'loading':
      return (
        <LoadingRegion label={strings.results.loading}>
          <RecipeCardSkeletons desktopColumns={desktopColumns} />
        </LoadingRegion>
      )

    case 'failed': {
      const { title, description } = failureText(feed.failure)
      return (
        <ErrorState
          title={title}
          description={description}
          size="compact"
          outline={failureOutline}
          illustration={failureIllustration(feed.failure, failureMascot)}
        >
          <Button icon="refresh" fullWidth onClick={feed.retry}>
            {strings.results.retry}
          </Button>
        </ErrorState>
      )
    }

    case 'empty':
      return empty

    case 'ready':
      return (
        <div className="flex flex-col gap-5.5 tablet:gap-6">
          <h2 className="sr-only">{strings.results.heading}</h2>
          <FeedGrid desktopColumns={desktopColumns}>
            {feed.recipes.map((recipe) => (
              <li key={recipe.id}>
                {below === undefined ? (
                  <ListableRecipeCard recipe={recipe} />
                ) : (
                  <div className="flex h-full flex-col gap-2.5">
                    <div className="flex-1">
                      {isUnavailable(recipe) ? (
                        <UnavailableRecipe />
                      ) : (
                        <RecipeCard recipe={recipe} />
                      )}
                    </div>
                    {below(recipe)}
                  </div>
                )}
              </li>
            ))}
          </FeedGrid>
          {feed.more.status === 'loading' && (
            <div aria-hidden="true">
              <RecipeCardSkeletons desktopColumns={desktopColumns} />
            </div>
          )}
          <LoadMore
            shown={feed.recipes.length}
            total={feed.total}
            more={feed.more}
            lastBatch={feed.lastBatch}
          />
        </div>
      )
  }
}
