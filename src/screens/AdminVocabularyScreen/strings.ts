import type { WordKind } from '../../api/vocabulary'
import { formatRecipeCount } from '../../lib/formatRecipeCount'

/** « utilisée par 11 recettes »: a tag is a masculine word, the two others are not. */
const feminine = (count: number) =>
  count === 0 ? 'pas encore utilisée' : `utilisée par ${formatRecipeCount(count)}`
const masculine = (count: number) =>
  count === 0 ? 'pas encore utilisé' : `utilisé par ${formatRecipeCount(count)}`

const lose = (count: number, what: string) => {
  if (count === 0) return 'Aucune recette ne l’utilise.'
  return count === 1
    ? `1 recette perd ${what}. Elle reste en ligne, simplement sans.`
    : `${count} recettes perdent ${what}. Elles restent en ligne, simplement sans.`
}

interface KindWords {
  tab: string
  /** The header of the table. */
  one: string
  add: string
  creation: string
  usage: (count: number) => string
  usageColumn: string
  /** What happens to the recipes; a unit in use is never deleted. */
  loss: (count: number) => string
  confirm: string
  empty: { title: string; description: string }
}

export const kinds: Record<WordKind, KindWords> = {
  categories: {
    tab: 'Catégories',
    one: 'Catégorie',
    add: 'Ajouter une catégorie',
    creation: 'Nouvelle catégorie',
    usage: feminine,
    usageColumn: 'Utilisée par',
    loss: (count) => lose(count, 'cette catégorie'),
    confirm: 'Supprimer la catégorie',
    empty: {
      title: 'Aucune catégorie',
      description: 'Les catégories rangent les recettes : « entrée », « dessert »…',
    },
  },
  tags: {
    tab: 'Tags',
    one: 'Tag',
    add: 'Ajouter un tag',
    creation: 'Nouveau tag',
    usage: masculine,
    usageColumn: 'Utilisé par',
    loss: (count) => lose(count, 'ce tag'),
    confirm: 'Supprimer le tag',
    empty: {
      title: 'Aucun tag',
      description: 'Les tags aident à retrouver une recette : « rapide », « de saison »…',
    },
  },
  units: {
    tab: 'Unités',
    one: 'Unité',
    add: 'Ajouter une unité',
    creation: 'Nouvelle unité',
    usage: feminine,
    usageColumn: 'Utilisée par',
    loss: (count) => lose(count, 'cette unité'),
    confirm: 'Supprimer l’unité',
    empty: {
      title: 'Aucune unité',
      description: 'Les unités disent combien : « gramme », « cuillère à soupe »…',
    },
  },
}

export const strings = {
  title: 'Catégories, tags, unités',
  loading: 'Chargement…',
  failure: 'La liste ne se charge pas.',
  abbreviation: 'Abrégé',
  parent: 'Rangée dans',
  noParent: 'Aucune (catégorie principale)',
  optional: 'facultatif',
  name: 'Nom',
  newName: 'Nouveau nom',
  nameMissing: 'Écris un nom.',
  taken: (name: string) => `« ${name} » existe déjà.`,
  save: 'Enregistrer',
  add: 'Ajouter',
  retry: 'Réessayer',
  cancel: 'Annuler',
  pending: 'Un instant…',
  actions: 'Actions',
  none: '–',
  unused: '–',
  edit: (name: string) => `Modifier « ${name} »`,
  delete: (name: string) => `Supprimer « ${name} »`,
  willShow: (count: number) =>
    count === 1
      ? '1 recette affichera le nouveau nom.'
      : `${count} recettes afficheront le nouveau nom.`,
  notSaved: 'Le nom n’a pas été enregistré.',
  added: (name: string) => `« ${name} » est dans la liste.`,
  saved: (name: string) => `« ${name} » est enregistré.`,
  deleted: (name: string) => `« ${name} » n’est plus dans la liste.`,
  gone: (name: string) => `« ${name} » n’existe plus : un autre admin l’a supprimé.`,
  question: (name: string) => `Supprimer « ${name} » ?`,
  unitInUse: (name: string, count: number) =>
    count <= 1
      ? `Une recette utilise « ${name} ». Change son unité avant de la supprimer.`
      : `${count} recettes utilisent « ${name} ». Change leur unité avant de la supprimer.`,
  categoryInUse: (name: string) =>
    `D’autres catégories sont rangées dans « ${name} ». Déplace-les avant de la supprimer.`,
  inUse: 'Une recette vient de s’en servir. Réessaie.',
} as const
