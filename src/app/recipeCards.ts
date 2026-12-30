import { mediaUrl, type PictureRef, type PictureUrlOf } from '../api/media'
import type { components } from '../api/schema'
import type { RecipeCardModel } from '../components/RecipeCard/RecipeCard'
import { paths } from './paths'
import { strings } from './strings'

type Schemas = components['schemas']

/** In a list, a recipe hidden from its owner: its place is kept, and only its id is known (to take it out). */
export interface UnavailableRecipeEntry {
  id: string
  /** What stands for its title wherever one is said. */
  title: string
  unavailable: true
}

export type RecipeEntry = RecipeCardModel | UnavailableRecipeEntry

export function isUnavailable(entry: RecipeEntry): entry is UnavailableRecipeEntry {
  return 'unavailable' in entry
}

/** The card shows « one or two » categories and three tags: more would break the rows' alignment. */
const MAX_CATEGORIES = 2
const MAX_TAGS = 3

function nonEmpty(text: string | undefined): string | undefined {
  return text === '' ? undefined : text
}

/**
 * The thumbnails of the cover pictures, in order. `coverMediaIds` lists them all; `coverMediaId` (the first) is what a back end
 * that does not send the list yet still says, so the card keeps its photo meanwhile.
 */
function coverIdsOf({
  coverMediaIds = [],
  coverMediaId,
}: Schemas['RecipeSummaryResponse']): readonly string[] {
  return coverMediaIds.length > 0 || !coverMediaId ? coverMediaIds : [coverMediaId]
}

/** The pictures of the hidden recipes among these, to read with the token (`useHiddenPictures`). */
export function hiddenCoversOf(
  pages: readonly Schemas['PageRecipeSummaryResponse'][],
): PictureRef[] {
  const ids = pages
    .flatMap((page) => page.content ?? [])
    .filter(({ hiddenAt }) => Boolean(hiddenAt))
    .flatMap(coverIdsOf)
  return [...new Set(ids)].map((id) => ({ id, variant: 'thumbnail' }))
}

function namesOf(items: readonly { name?: string }[] | undefined): string[] {
  return (items ?? []).flatMap((item) => (item.name ? [item.name] : []))
}

/**
 * The card of a summary, or nothing when the summary lacks what a card cannot do without. The
 * generated types make every field optional; a recipe with no id or title cannot be linked or named.
 */
export function toRecipeCard(
  summary: Schemas['RecipeSummaryResponse'],
  hiddenUrlOf: PictureUrlOf = () => undefined,
): RecipeCardModel | undefined {
  const { id, title } = summary
  if (!id || !title) return undefined

  const hidden = Boolean(summary.hiddenAt)
  const urlOf = hidden ? hiddenUrlOf : mediaUrl
  const tags = namesOf(summary.tags)
  return {
    id,
    path: paths.recipe(id),
    title,
    coverUrls: coverIdsOf(summary)
      .map((mediaId) => urlOf(mediaId, 'thumbnail'))
      .filter((url) => url !== undefined),
    categories: namesOf(summary.categories).slice(0, MAX_CATEGORIES),
    tags: tags.slice(0, MAX_TAGS),
    hiddenTagCount: Math.max(0, tags.length - MAX_TAGS),
    author: nonEmpty(summary.author?.username),
    createdAt: summary.createdAt,
    ...(hidden && { hidden }),
  }
}

function toEntry(
  summary: Schemas['RecipeSummaryResponse'],
  hiddenUrlOf: PictureUrlOf | undefined,
): RecipeEntry | undefined {
  if (summary.unavailable === true && summary.id) {
    return { id: summary.id, title: strings.unavailableRecipe, unavailable: true }
  }
  return toRecipeCard(summary, hiddenUrlOf)
}

/**
 * Every card of the pages loaded so far, in order. A recipe added while the reader was scrolling
 * pushes the one before it onto the next page: it is listed once, where it first appeared.
 */
export function recipeCardsOf(
  pages: readonly Schemas['PageRecipeSummaryResponse'][],
  hiddenUrlOf?: PictureUrlOf,
): RecipeEntry[] {
  const seen = new Set<string>()
  return pages
    .flatMap((page) => page.content ?? [])
    .flatMap((summary) => {
      const card = toEntry(summary, hiddenUrlOf)
      if (card === undefined || seen.has(card.id)) return []
      seen.add(card.id)
      return [card]
    })
}
