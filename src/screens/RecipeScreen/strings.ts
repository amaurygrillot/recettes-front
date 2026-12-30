export const strings = {
  back: 'Retour aux recettes',
  addPhoto: 'Ajouter une photo',

  // After a recipe is created, the celebrating mascot.
  published: {
    title: 'Ta recette est publiée !',
    description: 'Toute la famille peut la lire et la cuisiner.',
    see: 'Voir la recette',
    another: 'Écrire une autre recette',
  },
  // Only its author and the administrators can read this.
  hidden: {
    author: (date: string) =>
      `Masquée par l’admin le ${date}. Les autres membres ne la voient plus.`,
    administrator: (date: string) =>
      `Masquée le ${date}. Son auteur la voit encore, avec cette mention.`,
  },
  cooking: {
    start: 'Cuisiner pas à pas',
    resume: (step: number) => `Reprendre à l'étape ${step}`,
  },

  actions: {
    menu: 'Actions sur la recette',
    edit: 'Modifier',
    delete: 'Supprimer',
  },
} as const
