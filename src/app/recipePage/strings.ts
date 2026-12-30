export const strings = {
  gallery: 'Photos de la recette',
  byline: 'Par',
  added: (date: string) => `ajoutée le ${date}`,
  modified: (date: string) => `modifiée le ${date}`,

  ingredients: {
    title: 'Les ingrédients',
  },

  steps: {
    title: 'La préparation',
    photo: (position: number, total: number) =>
      total === 1 ? 'Agrandir la photo' : `Agrandir la photo ${position} sur ${total}`,
    none: {
      title: "Pas encore d'étapes",
      description: "L'auteur n'a pas encore écrit les étapes de cette recette. Reviens plus tard.",
    },
    stepLabel: (number: number) => `Étape ${number}`,
  },

  advice: {
    label: 'Le conseil de la cuisinière',
    title: 'le conseil de la cuisinière',
  },

  loading: 'Chargement de la recette…',
} as const
