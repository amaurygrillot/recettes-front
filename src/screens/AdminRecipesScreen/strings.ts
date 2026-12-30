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
  title: 'Recettes',
  loading: 'Chargement des recettes…',
  failure: 'Les recettes ne se chargent pas.',
  search: 'Cherche un titre ou un auteur',
  clear: 'Effacer la recherche',
  categories: 'Catégorie',
  everything: 'Toutes',
  count: (total: number, newestFirst: boolean) =>
    `${formatRecipeCount(total)}${newestFirst ? ', la plus récente d’abord' : ''}`,
  sort: 'Trier',
  sorts: {
    CREATED_AT: {
      first: 'DESC',
      DESC: 'Date, récente d’abord',
      ASC: 'Date, ancienne d’abord',
    },
    TITLE: { first: 'ASC', ASC: 'Titre, de A à Z', DESC: 'Titre, de Z à A' },
    AUTHOR: { first: 'ASC', ASC: 'Auteur, de A à Z', DESC: 'Auteur, de Z à A' },
  },
  columns: {
    photo: 'Photo',
    recipe: 'Recette',
    author: 'Auteur',
    category: 'Catégorie',
    published: 'Publiée',
    state: 'État',
    open: 'Ouvrir',
  },
  visible: 'Visible',
  hidden: 'Masquée',
  none: {
    title: 'Aucune recette trouvée',
    description: 'Essaie un autre mot, ou une autre catégorie.',
    seeAll: 'Voir toutes les recettes',
  },
} as const
