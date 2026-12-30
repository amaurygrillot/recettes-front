import type { LoadMoreWords } from '../../components/LoadMore/strings'
import { formatRecipeCount } from '../../lib/formatRecipeCount'

export const loadMoreWords: LoadMoreWords = {
  action: 'Voir plus de recettes',
  count: (shown, total) => `${shown} sur ${formatRecipeCount(total)}`,
  incoming: () => 'Chargement de la suite…',
  loaded: (count) => `${formatRecipeCount(count)} de plus`,
  end: (total) => `Tu as tout vu : ${formatRecipeCount(total)}.`,
}

export const strings = {
  title: 'Visites par recette',
  loading: 'Chargement des visites…',
  search: 'Cherche un titre ou un auteur',
  clear: 'Effacer la recherche',
  count: (total: number, period: string) => `${formatRecipeCount(total)}, ${period}`,
  sort: 'Trier',
  sorts: {
    VISITS: { first: 'DESC', DESC: 'Les plus vues', ASC: 'Les moins vues' },
    CHANGE: { first: 'DESC', DESC: 'Celles qui montent', ASC: 'Celles qui baissent' },
    PREVIOUS_VISITS: { first: 'DESC', DESC: 'Les plus vues avant', ASC: 'Les moins vues avant' },
    TOTAL_VISITS: {
      first: 'DESC',
      DESC: 'Les plus vues depuis leur publication',
      ASC: 'Les moins vues depuis leur publication',
    },
    TITLE: { first: 'ASC', ASC: 'Titre, de A à Z', DESC: 'Titre, de Z à A' },
    AUTHOR: { first: 'ASC', ASC: 'Auteur, de A à Z', DESC: 'Auteur, de Z à A' },
  },
  columns: {
    recipe: 'Recette',
    author: 'Auteur',
    visits: 'Visites',
    previous: 'Avant',
    change: 'Écart',
    total: 'Depuis sa publication',
    open: 'Ouvrir',
  },
  unknown: '–',
  none: {
    title: 'Aucune recette trouvée',
    description: 'Essaie un autre mot.',
    seeAll: 'Voir toutes les recettes',
  },
} as const
