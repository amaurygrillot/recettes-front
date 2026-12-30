import type { LoadMoreWords } from '../../components/LoadMore/strings'
import { formatRecipeCount } from '../../lib/formatRecipeCount'

const members = (count: number) => `${count} ${count < 2 ? 'membre' : 'membres'}`

export const loadMoreWords: LoadMoreWords = {
  action: 'Voir plus de membres',
  count: (shown, total) => `${shown} sur ${members(total)}`,
  incoming: () => 'Chargement de la suite…',
  loaded: (count) => `${members(count)} de plus`,
  end: (total) => `Tu as tout vu : ${members(total)}.`,
}

export const strings = {
  title: 'Membres',
  loading: 'Chargement des membres…',
  failure: 'La liste ne se charge pas.',
  search: 'Cherche un membre',
  clear: 'Effacer la recherche',
  count: members,
  sort: 'Trier',
  sorts: {
    CREATED_AT: {
      first: 'DESC',
      DESC: 'Inscription, récente d’abord',
      ASC: 'Inscription, ancienne d’abord',
    },
    USERNAME: { first: 'ASC', ASC: 'Nom, de A à Z', DESC: 'Nom, de Z à A' },
    RECIPE_COUNT: {
      first: 'DESC',
      DESC: 'Recettes, du plus au moins',
      ASC: 'Recettes, du moins au plus',
    },
    LIST_COUNT: {
      first: 'DESC',
      DESC: 'Listes, du plus au moins',
      ASC: 'Listes, du moins au plus',
    },
    LAST_LOGIN: {
      first: 'DESC',
      DESC: 'Connexion, récente d’abord',
      ASC: 'Connexion, ancienne d’abord',
    },
  },
  everybody: 'Tous',
  admins: 'Admins',
  adminsCount: (count: number) => `Admins · ${count}`,
  summary: (recipeCount: number, month: string) =>
    `${formatRecipeCount(recipeCount)} · inscrit en ${month}`,
  admin: 'Admin',
  suspended: 'Désactivé',
  protected: 'Protégé',
  you: 'c’est toi',
  since: (day: string) => `depuis le ${day}`,
  unknown: '–',
  byYou: 'toi',
  columns: {
    avatar: 'Portrait',
    member: 'Membre',
    recipes: 'Recettes',
    lists: 'Listes',
    signedUp: 'Inscription',
    lastLogin: 'Dernière connexion',
    open: 'Ouvrir',
    admin: 'Admin',
    code: 'Double authentification',
    named: 'Nommé le',
    by: 'Par',
  },
  nobody: {
    title: 'Personne à ce nom',
    description: 'Vérifie l’orthographe, ou cherche un bout du nom.',
    pending: 'Son compte est peut-être encore en attente.',
    seePending: 'Voir les comptes en attente',
  },
  name: 'Nommer un admin',
  alreadyAdmin: 'déjà admin',
} as const
