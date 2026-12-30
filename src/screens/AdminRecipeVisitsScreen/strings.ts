export const strings = {
  back: 'Visites par recette',
  unknownAuthor: '–',
  loading: 'Chargement des visites…',
  published: (author: string, day: string) => `${author} · publiée le ${day}`,
  tiles: { label: 'En bref', rank: 'Rang', total: 'Depuis sa publication' },
  rank: (rank: number) => (rank === 1 ? 'er' : 'e'),
  outOf: (count: string) => `sur ${count}`,
  units: { day: 'Par jour', week: 'Par semaine', month: 'Par mois' },
  bornIn: (day: string) => `Publiée le ${day} : rien avant.`,
  open: 'Ouvrir la recette',
  none: {
    title: 'Pas encore de visite',
    description: 'Personne ne l’a ouverte sur cette période.',
  },
  gone: { text: 'Cette recette n’existe plus.', action: 'Voir les autres recettes' },
} as const
