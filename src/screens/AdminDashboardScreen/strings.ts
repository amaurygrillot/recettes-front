export const strings = {
  title: 'Tableau de bord',
  loading: 'Chargement des chiffres…',
  failure: 'Les chiffres ne se chargent pas.',
  waiting: (count: number) =>
    count === 1 ? '1 compte attend ta validation' : `${count} comptes attendent ta validation`,
  tiles: { label: 'En bref', members: 'Membres', recipes: 'Recettes', lists: 'Listes' },
  createdRecipes: 'Recettes créées',
  mostVisited: {
    title: 'Les plus vues',
    loading: 'Chargement des recettes les plus vues…',
    none: 'Aucune recette ouverte sur cette période.',
    all: 'Toutes les recettes',
  },
  newest: {
    title: 'Derniers inscrits',
    loading: 'Chargement des derniers inscrits…',
    failure: 'Les membres ne se chargent pas.',
    joined: (day: string) => `inscrit le ${day}`,
  },
  nothing: {
    title: 'Rien sur cette période',
    description: 'Essaie une période plus longue.',
  },
} as const
