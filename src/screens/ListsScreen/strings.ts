export const strings = {
  title: 'Mes listes',
  newList: 'Nouvelle liste',
  limit: 'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
  loading: 'Chargement de tes listes…',
  empty: {
    title: 'Aucune liste pour l’instant',
    description: 'Range tes recettes par envie : Noël, À tester, Recettes de mamie…',
    create: 'Créer ma première liste',
  },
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
}

/** A member has at most 50 lists (the back end's limit, `RecipeListService.MAX_LISTS_PER_MEMBER`). */
export const MAX_LISTS = 50
