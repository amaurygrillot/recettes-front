import type { AdminActionType } from '../../api/adminActions'
import type { LoadMoreWords } from '../../components/LoadMore/strings'

const actions = (count: number) => `${count} ${count < 2 ? 'action' : 'actions'}`

export const loadMoreWords: LoadMoreWords = {
  action: 'Voir plus d’actions',
  count: (shown, total) => `${shown} sur ${actions(total)}`,
  incoming: () => 'Chargement de la suite…',
  loaded: (count) => `${actions(count)} de plus`,
  end: (total) => `Tu as tout vu : ${actions(total)}.`,
}

const of = (name: string) => (/^[aeiouyàâäéèêëîïôöùûü]/i.test(name) ? `d’${name}` : `de ${name}`)

/** The sentence with the name of what was touched, or without it: a deleted member or recipe has none left. */
type Sentence = (name: string | null) => string

const account =
  (what: string): Sentence =>
  (name) =>
    name === null ? `Un compte ${what}` : `Compte ${of(name)} ${what}`
const member =
  (what: string): Sentence =>
  (name) =>
    name === null ? `Un compte ${what}` : `${name} ${what}`
const thing =
  (kind: string, what: string): Sentence =>
  (name) =>
    name === null ? `${kind} ${what}` : `${kind} «\u00a0${name}\u00a0» ${what}`

export const sentences: Record<AdminActionType, Sentence> = {
  REGISTRATION_APPROVED: account('validé'),
  REGISTRATION_REJECTED: account('refusé'),
  ADMIN_NAMED: member('nommé admin'),
  ADMIN_REMOVED: member('n’est plus admin'),
  MEMBER_LOGGED_OUT: account('déconnecté partout'),
  MEMBER_SUSPENDED: account('désactivé'),
  MEMBER_REINSTATED: account('réactivé'),
  MEMBER_TWO_FACTOR_RESET: (name) =>
    name === null
      ? 'Double authentification remise à zéro'
      : `Double authentification ${of(name)} remise à zéro`,
  MEMBER_DELETED: account('supprimé'),
  LOGIN_CODE_REFUSED: () => 'Code refusé à la connexion',
  ADMIN_SPACE_CODE_REFUSED: () => 'Code refusé à l’ouverture de l’espace admin',
  RECIPE_UPDATED: thing('Recette', 'modifiée'),
  RECIPE_DELETED: thing('Recette', 'supprimée'),
  RECIPE_HIDDEN: thing('Recette', 'masquée'),
  RECIPE_SHOWN: thing('Recette', 'remontrée'),
  CATEGORY_CREATED: thing('Catégorie', 'ajoutée'),
  CATEGORY_UPDATED: thing('Catégorie', 'modifiée'),
  CATEGORY_DELETED: thing('Catégorie', 'supprimée'),
  TAG_CREATED: thing('Tag', 'ajouté'),
  TAG_UPDATED: thing('Tag', 'modifié'),
  TAG_DELETED: thing('Tag', 'supprimé'),
  UNIT_CREATED: thing('Unité', 'ajoutée'),
  UNIT_UPDATED: thing('Unité', 'modifiée'),
  UNIT_DELETED: thing('Unité', 'supprimée'),
  INGREDIENT_UPDATED: thing('Ingrédient', 'modifié'),
  INGREDIENT_DELETED: thing('Ingrédient', 'supprimé'),
}

export const strings = {
  title: 'Journal des actions',
  loading: 'Chargement du journal…',
  failure: 'Le journal ne se charge pas.',
  filters: {
    actor: 'Qui',
    period: 'Période',
    everybody: 'Tout le monde',
    somebody: 'Un autre compte',
  },
  periods: { week: '7 jours', month: '30 jours', quarter: '3 mois', year: 'Un an' },
  outcomes: { SUCCESS: 'Réussi', FAILURE: 'Raté' },
  you: 'toi',
  deletedAccount: 'un compte supprimé',
  today: 'Aujourd’hui',
  yesterday: 'Hier',
  columns: { date: 'Date', action: 'Action', actor: 'Qui', outcome: 'Résultat' },
  empty: {
    title: 'Rien sur cette période',
    description: 'Élargis la période ou enlève un filtre.',
    clear: 'Effacer les filtres',
  },
} as const
