import { mediaUrl, type PictureUrlOf } from '../api/media'
import type { components } from '../api/schema'
import type { SliderPhoto } from '../components/PhotoSlider/PhotoSlider'
import type { ViewerPhoto } from '../components/PhotoViewer/PhotoViewer'
import { formatLongDate } from '../lib/formatLongDate'
import { formatShortDate } from '../lib/formatShortDate'
import { ingredientLine, type IngredientLine } from '../lib/ingredientLine'
import type { BaseYield } from '../lib/quantityFactor'

type Schemas = components['schemas']

export interface IngredientGroupView {
  /** Absent for a recipe with one group and no heading. */
  title: string | undefined
  lines: readonly IngredientLine[]
}

/** A step's picture: the small one is shown in the page, the full one in the viewer. */
export interface StepPhoto extends ViewerPhoto {
  thumbnailUrl: string
}

export interface StepView {
  /** Counted from 1. */
  number: number
  /** The step's rich text, as stored. */
  html: string
  photos: readonly StepPhoto[]
}

/** What the recipe page shows, certain of every field the API leaves optional. */
export interface RecipeView {
  id: string
  title: string
  categories: readonly string[]
  tags: readonly string[]
  authorId: string | undefined
  authorName: string | undefined
  addedOn: string | undefined
  /** Only when the recipe was changed on another day than the one it was added. */
  modifiedOn: string | undefined
  /** When an administrator hid it: only its author and the administrators still get it. */
  hiddenOn: string | undefined
  introduction: string | undefined
  photos: readonly SliderPhoto[]
  /** What the recipe makes, when its author said it: what its amounts can be adapted to. */
  baseYield: BaseYield | undefined
  ingredientGroups: readonly IngredientGroupView[]
  steps: readonly StepView[]
  advice: string | undefined
}

/** Whether rich text says anything: an editor that was emptied leaves `<p></p>` behind. */
export function hasText(html: string | null | undefined): html is string {
  if (html === null || html === undefined) return false
  return html.replace(/<[^>]*>|&nbsp;/g, ' ').trim() !== ''
}

function nonBlank(text: string | null | undefined): string | undefined {
  const trimmed = text?.trim()
  return trimmed === undefined || trimmed === '' ? undefined : trimmed
}

function namesOf(items: readonly { name?: string }[] | undefined): string[] {
  return (items ?? []).flatMap((item) => (item.name ? [item.name] : []))
}

/** The pictures of a recipe or of a step, each with its full-size and its thumbnail address. */
function photosOf(
  pictures: readonly Schemas['RecipePictureResponse'][] | undefined,
  urlOf: PictureUrlOf,
): StepPhoto[] {
  return (pictures ?? []).flatMap(({ mediaId, altText }) => {
    if (!mediaId) return []
    const url = urlOf(mediaId, 'full')
    const thumbnailUrl = urlOf(mediaId, 'thumbnail')
    if (url === undefined || thumbnailUrl === undefined) return []
    return [{ id: mediaId, url, thumbnailUrl, alt: altText ?? '' }]
  })
}

/**
 * The unit as a line shows it: its abbreviation (« g »), else its name; nothing for a hidden one,
 * nor for a bare count, which the back end sends as `null` though the contract does not say so.
 */
function shownUnit(unit: Schemas['UnitResponse'] | null | undefined) {
  if (!unit || unit.hidden) return { unit: undefined }
  const { abbreviation, name } = unit
  return {
    unit: abbreviation ?? name,
    // « pincée » is its own abbreviation: it is a word like any other.
    abbreviated: Boolean(abbreviation) && abbreviation !== name,
  }
}

function groupOf(group: Schemas['RecipeIngredientGroupResponse']): IngredientGroupView {
  const lines = (group.ingredients ?? []).flatMap((line) =>
    line.ingredient?.name
      ? [
          ingredientLine({
            name: line.ingredient.name,
            quantity: line.quantity,
            ...shownUnit(line.unit),
            note: line.note,
          }),
        ]
      : [],
  )
  return { title: nonBlank(group.title), lines }
}

/**
 * The page of a recipe, or nothing for a response that has no id or no title (it could not be shown). `urlOf` says
 * where its pictures are shown from, for a hidden recipe (`useRecipeView`).
 */
export function toRecipeView(
  recipe: Schemas['RecipeResponse'],
  urlOf: PictureUrlOf = mediaUrl,
): RecipeView | undefined {
  const { id, title } = recipe
  if (!id || !title) return undefined

  const addedOn = recipe.createdAt === undefined ? undefined : formatLongDate(recipe.createdAt)
  const changedOn = recipe.updatedAt === undefined ? undefined : formatLongDate(recipe.updatedAt)
  const introduction = recipe.introduction?.text

  return {
    id,
    title,
    categories: namesOf(recipe.categories),
    tags: namesOf(recipe.tags),
    authorId: recipe.author?.id,
    authorName: recipe.author?.username,
    addedOn,
    hiddenOn: recipe.hiddenAt ? formatShortDate(recipe.hiddenAt) : undefined,
    modifiedOn: changedOn !== undefined && changedOn !== addedOn ? changedOn : undefined,
    introduction: hasText(introduction) ? introduction : undefined,
    photos: photosOf(recipe.coverPictures, urlOf),
    // An older back end sends no field at all, which is the same as a recipe that does not say.
    baseYield: recipe.recipeYield
      ? { count: recipe.recipeYield.quantity, word: recipe.recipeYield.label }
      : undefined,
    ingredientGroups: (recipe.ingredientGroups ?? [])
      .map(groupOf)
      .filter((group) => group.lines.length > 0),
    steps: (recipe.steps ?? [])
      .map((step) => ({ html: step.instruction ?? '', photos: photosOf(step.pictures, urlOf) }))
      // A step may be only pictures; one with neither words nor a picture says nothing.
      .filter((step) => hasText(step.html) || step.photos.length > 0)
      .map((step, position) => ({ number: position + 1, ...step })),
    advice: hasText(recipe.recommendations) ? recipe.recommendations : undefined,
  }
}
