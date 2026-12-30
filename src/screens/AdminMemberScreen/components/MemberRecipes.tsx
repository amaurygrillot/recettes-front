import type { Member } from '../../../api/members'
import { AdminCard } from '../../../app/admin/AdminCard'
import { LoadFailure } from '../../../app/admin/LoadFailure'
import { adminRecipeSearchPath, paths } from '../../../app/paths'
import { isUnavailable } from '../../../app/recipeCards'
import { useRecipeFeed } from '../../../app/useRecipeFeed'
import { EntryRow } from '../../../components/EntryRow/EntryRow'
import { LinkButton } from '../../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../../components/LoadingRegion/LoadingRegion'
import { Skeleton } from '../../../components/Skeleton/Skeleton'
import { Thumbnail } from '../../../components/Thumbnail/Thumbnail'
import { formatShortDate } from '../../../lib/formatShortDate'
import { strings } from '../strings'

const words = strings.theirRecipes
const SHOWN = 3

/** Their latest recipes, and the way to the others. */
export function MemberRecipes({ member }: { member: Member }) {
  return (
    <AdminCard title={words.title}>
      <LatestRecipes member={member} />
    </AdminCard>
  )
}

function LatestRecipes({ member: { id, username, recipeCount } }: { member: Member }) {
  const feed = useRecipeFeed({ authorId: id })

  if (feed.status === 'loading') {
    return (
      <LoadingRegion label={words.loading}>
        <Skeleton className="h-50 rounded-l" />
      </LoadingRegion>
    )
  }
  if (feed.status === 'failed') return <LoadFailure message={words.failure} onRetry={feed.retry} />
  if (feed.status === 'empty') return <p className="text-body text-ink-700">{words.none}</p>

  const recipes = feed.recipes
    .flatMap((entry) => (isUnavailable(entry) ? [] : [entry]))
    .slice(0, SHOWN)
  return (
    <>
      <ul>
        {recipes.map(({ id: recipeId, title, coverUrls, createdAt }) => (
          <li key={recipeId}>
            <EntryRow
              to={paths.adminRecipe(recipeId)}
              leading={<Thumbnail url={coverUrls[0]} />}
              title={title}
              detail={createdAt === undefined ? undefined : formatShortDate(createdAt)}
            />
          </li>
        ))}
      </ul>
      <LinkButton to={adminRecipeSearchPath(username)} variant="quiet" size="medium" fullWidth>
        {words.all(recipeCount)}
      </LinkButton>
    </>
  )
}
