import { useState } from 'react'
import { mediaUrl, useHiddenPictures, type PictureRef } from '../api/media'
import type { components } from '../api/schema'
import { toRecipeView, type RecipeView } from './recipeView'

type Recipe = components['schemas']['RecipeResponse']

export type RecipeViewState =
  | { status: 'loading' }
  /** The answer lacks what a page cannot do without. */
  | { status: 'unreadable' }
  | { status: 'ready'; view: RecipeView }

const NO_PICTURE: readonly PictureRef[] = []

function picturesIn(recipe: Recipe): PictureRef[] {
  const pictures = [
    ...(recipe.coverPictures ?? []),
    ...(recipe.steps ?? []).flatMap((step) => step.pictures ?? []),
  ]
  const ids = new Set(pictures.flatMap(({ mediaId }) => (mediaId ? [mediaId] : [])))
  return [...ids].flatMap((id) => [
    { id, variant: 'full' as const },
    { id, variant: 'thumbnail' as const },
  ])
}

/**
 * A recipe as its pages show it. A hidden one waits for its pictures, which are read with the token
 * first, unless it was on the screen a moment ago: the browser still has the public ones.
 */
export function useRecipeView(recipe: Recipe | undefined): RecipeViewState {
  const hidden = Boolean(recipe?.hiddenAt)
  const pictures = useHiddenPictures(recipe && hidden ? picturesIn(recipe) : NO_PICTURE)
  // Adjusting state while rendering, the way React documents it.
  const [shownId, setShownId] = useState<string>()
  if (recipe !== undefined && !hidden && shownId !== recipe.id) setShownId(recipe.id)
  if (recipe === undefined) return { status: 'loading' }
  if (pictures.pending && shownId !== recipe.id) return { status: 'loading' }
  const view = toRecipeView(recipe, hidden && !pictures.pending ? pictures.urlOf : mediaUrl)
  return view === undefined ? { status: 'unreadable' } : { status: 'ready', view }
}
