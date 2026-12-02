/** What several places say about the member's lists, the same way (L24). */

/** A member has at most 50 lists (the back end's limit, `RecipeListService.MAX_LISTS_PER_MEMBER`). */
export const MAX_LISTS = 50

export const listsWords = {
  loading: 'Chargement de tes listes…',
  limit: 'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
  failure: {
    network: {
      title: 'Pas de connexion pour le moment',
      description: 'Vérifie ta connexion internet, puis réessaie. Tes listes t’attendent.',
    },
    other: {
      title: 'Impossible de charger tes listes',
      description:
        'Un souci de notre côté. Tes listes n’ont pas disparu : réessaie dans un instant.',
    },
    retry: 'Réessayer',
  },
  /** Said when a card leaves the list on show: the recipe, the list and what is left. */
  leftList: (recipe: string, list: string, remaining: number): string => {
    const left =
      remaining === 0
        ? 'La liste est vide.'
        : `Il reste ${remaining} ${remaining === 1 ? 'recette' : 'recettes'}.`
    return `${recipe} retirée de ${list}. ${left}`
  },
}
