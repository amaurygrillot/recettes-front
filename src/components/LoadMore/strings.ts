// French writes the singular for 0 and 1.
const recipes = (count: number) => `${count} ${count < 2 ? 'recette' : 'recettes'}`

/** What is being listed, in the sentences around the button. */
export interface LoadMoreWords {
  action: string
  count: (shown: number, total: number) => string
  incoming: (count: number) => string
  loaded: (count: number) => string
  end: (total: number) => string
}

export const strings = {
  waiting: 'Chargement…',
  retry: 'Réessayer',
} as const

export const recipeWords: LoadMoreWords = {
  action: 'Voir plus de recettes',
  count: (shown: number, total: number) => `${shown} sur ${recipes(total)}`,
  incoming: (count: number) => `Chargement de ${count} recettes de plus…`,
  loaded: (count: number) => `${recipes(count)} de plus chargée${count < 2 ? '' : 's'}`,
  end: (total: number) => `Tu as tout vu : ${recipes(total)}.`,
}
