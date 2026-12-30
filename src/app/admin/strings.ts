export const strings = {
  /** Which part of the site this is, beside the titles. */
  mark: 'Admin',
  navigation: {
    phone: 'Administration',
    desktop: 'Administration, ordinateur',
    registrations: 'Comptes',
    members: 'Membres',
    recipes: 'Recettes',
    vocabulary: 'Catégories',
    // The board's word: « Journal » would be mistaken for the server's logs.
    actions: 'Actions',
    more: 'Plus',
    backToSite: 'Retour au site',
    waiting: (count: number) => `${count} en attente`,
  },
  retry: 'Réessayer',
  code: { active: 'Code en place', todo: 'Code à mettre en place', none: 'Pas de code' },
  // Every action that cannot be taken back asks for the same three things (board 91).
  danger: {
    typeToConfirm: (word: string) => `Tape « ${word} » pour confirmer`,
    cancel: 'Annuler',
    noCode:
      'Il faut un code de ton téléphone. Active d’abord la double authentification sur ta page Compte.',
  },
  // The server closed it: 15 minutes without a request.
  reopening: {
    title: 'Espace admin',
    text: 'Il s’est refermé. Tape un nouveau code pour continuer.',
    leave: 'Revenir au site',
  },
  // The server asks administrators for a second factor since this session started.
  setup: {
    title: 'Protège d’abord ton compte',
    text: 'L’espace admin demande un code en plus du mot de passe. Active la double authentification sur ta page Compte, puis reviens ici.',
    action: 'Aller à ma page Compte',
  },
  approval: {
    done: (username: string) => `${username} est validé.`,
    doneMany: (count: number) => `${count} comptes sont validés.`,
    undo: 'Annuler',
    failed: (username: string) => `${username} n’a pas été validé.`,
    // Another administrator was first.
    alreadyApproved: (username: string) => `${username} a déjà été validé, par un autre admin.`,
    gone: (username: string) => `Le compte ${username} n’existe plus.`,
  },
} as const
