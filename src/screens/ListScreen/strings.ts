// French writes the singular for 1; « aucune » stands for none.
function found(count: number, total: number): string {
  if (count === 0) return `Aucune recette sur ${total}`
  return count === 1 ? `1 recette sur ${total}` : `${count} recettes sur ${total}`
}

/** What a removal says to those who do not see the card leave: the recipe, the list and what is left. */
function removed(recipe: string, list: string, remaining: number): string {
  const left =
    remaining === 0
      ? 'La liste est vide.'
      : `Il reste ${remaining} ${remaining === 1 ? 'recette' : 'recettes'}.`
  return `${recipe} retirée de ${list}. ${left}`
}

export const strings = {
  back: 'Retour à Mes listes',
  backDesktop: 'Mes listes',
  actions: {
    menu: 'Actions sur la liste',
    manage: 'Gérer la liste',
    edit: 'Modifier la liste',
    delete: 'Supprimer la liste',
    editShort: 'Modifier',
    deleteShort: 'Supprimer',
  },
  loading: 'Chargement de la liste…',
  deleted: (name: string) => `Liste ${name} supprimée.`,
  deletionFailed: 'Suppression impossible. Vérifie ta connexion, puis réessaie.',
  retry: 'Réessayer',
  gone: 'Cette liste n’existe plus.',
  notFound: {
    title: 'Cette liste n’existe plus',
    description: 'Elle a peut-être été supprimée, ou le lien n’est plus le bon.',
    action: 'Voir mes listes',
  },
  failure: {
    network: {
      title: 'Pas de connexion pour le moment',
      description: 'Vérifie ta connexion internet, puis réessaie. Ta liste t’attend.',
    },
    other: {
      title: 'Impossible de charger la liste',
      description: 'Un souci de notre côté. Ta liste n’a pas disparu : réessaie dans un instant.',
    },
  },
  results: {
    found,
    sortTitle: 'Trier par',
  },
  empty: {
    title: 'Cette liste est vide',
    description: 'Ajoute des recettes depuis leur carte ou leur page.',
    action: 'Parcourir les recettes',
  },
  noResult: {
    title: (words: string) => `Aucune recette pour «\u00a0${words}\u00a0»`,
    // When only filters narrow the list (a title the boards do not give).
    titleFilters: 'Aucune recette ne correspond',
    description: (list: string) =>
      `Dans ${list}, rien ne correspond. Retire un critère pour en voir davantage.`,
    clear: 'Tout effacer',
  },
  manage: {
    done: 'Terminé',
    banner: 'Gérer la liste : touche «\u00a0Retirer\u00a0» sous une recette.',
    remove: 'Retirer',
    removeName: (recipe: string) => `Retirer ${recipe}`,
    removing: 'Retrait…',
    removingName: (recipe: string) => `Retrait en cours : ${recipe}`,
    removed,
    toast: (list: string) => `Retirée de ${list}.`,
    undo: 'Annuler',
    removeFailed: 'Impossible de retirer la recette. Vérifie ta connexion, puis réessaie.',
    undoFailed: 'Impossible de remettre la recette. Vérifie ta connexion, puis réessaie.',
    recipeGone: (list: string) =>
      `Cette recette n’existe plus : elle ne peut pas revenir dans ${list}.`,
    full: (list: string) =>
      `${list} est pleine : 200 recettes au plus. Retire-en une, puis remets celle-ci.`,
    resumed: {
      removal: 'Reconnecté. La recette n’a pas été retirée.',
      // The same, for « Annuler » (a sentence L24 does not give).
      return: 'Reconnecté. La recette n’a pas été remise.',
    },
    // Said to those who do not see the card come back (a sentence L24 does not give).
    returned: (recipe: string, list: string) => `${recipe} remise dans ${list}.`,
  },
}
