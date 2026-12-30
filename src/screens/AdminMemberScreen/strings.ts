import type { MemberAction } from '../../api/members'
import type { ConflictReason } from '../../api/failure'
import { formatRecipeCount } from '../../lib/formatRecipeCount'

/** What a question asks and what its button does. The dangerous ones add their summary (`dangers`). */
interface Words {
  button: string
  /** The notification once it is done; naming says it on the page. */
  done: (name: string) => string
  failed: string
}

const deleted = (count: number) => (count === 0 ? 'aucune' : `${count}, supprimées`)

export const actions: Record<MemberAction, Words> = {
  name: {
    button: 'Nommer admin',
    done: (name) => `${name} est nommé admin.`,
    failed: 'Impossible de changer les droits.',
  },
  'remove-rights': {
    button: 'Retirer les droits',
    done: (name) => `${name} n’est plus admin.`,
    failed: 'Impossible de changer les droits.',
  },
  'reset-code': {
    button: 'Remettre à zéro son code',
    done: (name) => `Le code de ${name} est remis à zéro.`,
    failed: 'Le code n’a pas été remis à zéro.',
  },
  logout: {
    button: 'Déconnecter partout',
    done: (name) => `${name} est déconnecté partout.`,
    failed: 'Ses sessions n’ont pas été fermées.',
  },
  suspend: {
    button: 'Désactiver le compte',
    done: (name) => `Le compte ${name} est désactivé.`,
    failed: 'Le compte n’a pas été désactivé.',
  },
  reinstate: {
    button: 'Réactiver le compte',
    done: (name) => `Le compte ${name} est réactivé.`,
    failed: 'Le compte n’a pas été réactivé.',
  },
  delete: {
    button: 'Supprimer le compte',
    done: (name) => `Le compte ${name} est supprimé.`,
    failed: 'Le compte n’a pas été supprimé.',
  },
}

/** The questions that a yes answers. */
export const questions = {
  suspend: {
    title: (name: string) => `Désactiver le compte ${name} ?`,
    text: 'Le compte ne peut plus se connecter. Ses recettes restent en ligne. Tu peux le réactiver quand tu veux.',
    confirm: 'Désactiver',
  },
  'reset-code': {
    title: (name: string) => `Remettre à zéro le code de ${name} ?`,
    text: 'Sa double authentification s’éteint, et un e-mail le prévient. Assure-toi que c’est bien lui qui te le demande.',
    confirm: 'Remettre à zéro',
  },
}

/** The questions that want a name and a code. */
export const dangers = {
  name: {
    title: (name: string) => `Nommer ${name} admin ?`,
    facts: [
      {
        label: 'Il pourra',
        value: 'valider les comptes, modérer, gérer les membres, nommer d’autres admins',
      },
      { label: 'Il ne pourra pas', value: 'ouvrir la console' },
    ],
    warning: 'Il pourra supprimer des comptes et des recettes.',
  },
  'remove-rights': {
    title: (name: string) => `Retirer ses droits à ${name} ?`,
    facts: [
      { label: 'Il garde', value: 'son compte, ses recettes, ses listes' },
      { label: 'Il perd', value: 'l’espace admin, tout de suite' },
    ],
    warning: 'S’il est en train de modérer, son écran se ferme.',
  },
  delete: {
    title: (name: string) => `Supprimer le compte ${name} ?`,
    facts: (recipes: number, lists: number, signedUp: string) => [
      { label: 'Recettes', value: deleted(recipes) },
      { label: 'Listes', value: deleted(lists) },
      { label: 'Inscription', value: signedUp },
    ],
    warning: 'C’est définitif. Ses recettes sortent aussi des listes des autres.',
  },
}

/** Why the server refused, when the account changed meanwhile or cannot be touched. */
export const conflicts: Partial<Record<ConflictReason, (name: string) => string>> = {
  'already-admin': (name) => `${name} est déjà admin.`,
  'account-not-active': (name) => `Le compte ${name} n’est pas actif.`,
  'protected-account': () => 'Ce compte ne se modifie pas ici.',
  'own-account': () => 'C’est ton propre compte : passe par ta page Compte.',
  'own-admin-rights': () => 'Tu ne peux pas te retirer tes propres droits.',
  'two-factor-not-active': (name) => `${name} n’a pas de double authentification.`,
}

export const strings = {
  back: 'Membres',
  loading: 'Chargement du membre…',
  failure: 'Le membre ne se charge pas.',
  gone: {
    title: 'Ce compte n’existe plus.',
    description: 'Il a été supprimé, ou le lien est cassé.',
    action: 'Revenir aux membres',
  },
  you: 'c’est toi',
  roles: { admin: 'Admin', member: 'Membre' },
  protected: 'Protégé',
  suspended: 'Désactivé',
  approved: (day: string) => `Inscription validée le ${day}`,
  recipes: 'Recettes',
  lists: 'Listes',
  lastLogin: 'Dernière connexion',
  neverSeen: 'pas encore vue',
  theirRecipes: {
    title: 'Ses recettes',
    loading: 'Chargement de ses recettes…',
    failure: 'Ses recettes ne se chargent pas.',
    none: 'Aucune recette pour l’instant.',
    all: (count: number) => (count < 2 ? 'Voir sa recette' : `Voir les ${count} recettes`),
  },
  actions: 'Actions',
  pending: 'Un instant…',
  resetHint: 'S’il a perdu son téléphone. Sa double authentification s’éteint.',
  deleteHint: (count: number) =>
    count === 0
      ? 'Rien ne se rattrape.'
      : `${count < 2 ? 'Sa recette est supprimée' : `Ses ${formatRecipeCount(count)} sont supprimées`} avec lui, même dans les listes des autres.`,
  rights: {
    title: 'Droits',
    active: 'Il a accès à l’espace admin.',
    nextLogin: 'Il aura l’espace admin à sa prochaine connexion.',
    afterCode:
      'Il aura l’espace admin à sa prochaine connexion, après avoir mis en place son code.',
  },
  notes: {
    ownRights: 'Tu ne peux pas te retirer tes propres droits. Demande à un autre admin.',
    ownAccount: 'Tu ne peux ni te désactiver ni te supprimer ici. Passe par ta page Compte.',
    protected: 'Ce compte ne se modifie pas ici : ni ses droits, ni son accès.',
  },
} as const
