import { useParams } from 'react-router'
import { useAdminRecipe } from '../../api/adminRecipes'
import { BackLink } from '../../app/admin/BackLink'
import { LoadFailure } from '../../app/admin/LoadFailure'
import { paths } from '../../app/paths'
import { RecipeSkeleton } from '../../app/recipePage/RecipeSkeleton'
import { useRecipeView } from '../../app/useRecipeView'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { ModeratedRecipe } from './components/ModeratedRecipe'
import { strings } from './strings'

/** `/admin/recettes/:id`: a recipe as the others see it, hidden or not, with the moderation (board 99). */
export function AdminRecipeScreen() {
  const { id = '' } = useParams()
  return (
    <main className="flex min-w-0 flex-col gap-3 pt-2 desktop:pt-0">
      <BackLink to={paths.adminRecipes}>{strings.back}</BackLink>
      <Recipe key={id} id={id} />
    </main>
  )
}

function Recipe({ id }: { id: string }) {
  const { data, error, refetch } = useAdminRecipe(id)
  const shown = useRecipeView(data?.recipe)

  if (error?.failure.kind === 'not-found') return <Gone />
  if (data !== undefined && shown.status === 'ready') {
    return (
      <ModeratedRecipe
        recipe={shown.view}
        listCount={data.listCount}
        recentVisits={data.recentVisits}
      />
    )
  }
  if (error || shown.status === 'unreadable') {
    return <LoadFailure message={strings.failure} onRetry={() => void refetch()} />
  }
  return <RecipeSkeleton />
}

function Gone() {
  return (
    <>
      <DashedNote>{strings.gone.text}</DashedNote>
      <LinkButton to={paths.adminRecipes} variant="secondary" size="medium" fullWidth>
        {strings.gone.action}
      </LinkButton>
    </>
  )
}
