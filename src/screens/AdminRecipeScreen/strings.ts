export const strings = {
  back: 'Recettes',
  failure: 'La recette ne se charge pas.',
  gone: {
    text: 'Cette recette n’existe plus : son auteur, ou un autre admin, vient de la supprimer.',
    action: 'Retour aux recettes',
  },
  hiddenOn: (day: string) =>
    `Masquée le ${day}. Son auteur la voit encore, avec la mention «\u00a0masquée par l’admin\u00a0».`,
  moderation: 'Modération',
  hide: 'Masquer',
  show: 'Remontrer',
  pending: 'Un instant…',
  delete: 'Supprimer',
  hidden: (title: string) => `« ${title} » est masquée.`,
  shown: (title: string) => `« ${title} » est de nouveau visible.`,
  deleted: (title: string) => `« ${title} » est supprimée.`,
  failed: {
    hide: 'La recette n’a pas été masquée.',
    show: 'La recette n’a pas été remontrée.',
    delete: 'La recette n’a pas été supprimée.',
  },
  deletion: {
    title: 'Supprimer cette recette ?',
    recipe: 'Recette',
    author: 'Auteur',
    lists: 'Dans',
    listCount: (count: number) => {
      if (count === 0) return 'aucune liste'
      return count === 1 ? '1 liste' : `${count} listes`
    },
    unknownAuthor: '–',
    warning: 'C’est définitif : les photos partent aussi.',
    // Hiding is nearly always enough; said only when it is still to be done.
    warningWithChoice:
      'C’est définitif : les photos partent aussi. Pour la cacher seulement, choisis « Masquer ».',
    confirm: 'Supprimer la recette',
  },
} as const
