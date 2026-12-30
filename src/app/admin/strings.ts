export const strings = {
  /** Which part of the site this is, beside the titles. */
  mark: 'Admin',
  navigation: {
    phone: 'Administration',
    desktop: 'Administration, ordinateur',
    dashboard: 'Tableau de bord',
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
  // The figures (boards 94 and 95).
  period: {
    label: 'Période',
    choices: { week: '7 j', month: '30 j', year: '12 mois', custom: 'Autre' },
    legends: {
      week: { current: '7 derniers jours', previous: 'les 7 d’avant' },
      month: { current: '30 derniers jours', previous: 'les 30 d’avant' },
      year: { current: '12 derniers mois', previous: 'les 12 d’avant' },
    },
    before: 'la période d’avant',
    dates: {
      title: 'Choisir les dates',
      from: 'Du',
      to: 'Au',
      compared: (from: string, to: string) =>
        `La période comparée est celle d’avant, de même durée : du ${from} au ${to}.`,
      show: 'Afficher',
      cancel: 'Annuler',
      problems: {
        missing: 'Choisis les deux dates.',
        future: 'La dernière date est au plus tard aujourd’hui.',
        order: 'La première date vient avant la dernière.',
        tooLong: 'Deux ans au plus.',
      },
    },
  },
  change: {
    more: (amount: string) => `${amount} de plus`,
    less: (amount: string) => `${amount} de moins`,
    same: 'pareil qu’avant',
  },
  chart: {
    inNumbers: (title: string) => `${title}, en chiffres`,
    description: (title: string) => `${title}, graphique en barres`,
    seeNumbers: 'Voir les chiffres',
    seeChart: 'Voir le graphique',
    columns: { period: 'Période', count: 'Nombre', previous: 'Avant' },
    before: (count: string) => `avant : ${count}`,
    unknown: '–',
  },
  visits: {
    title: 'Visites',
    failure: 'Les visites ne se chargent pas.',
    never: 'Les visites ne sont pas comptées sur ce site.',
    stopped: 'Les visites ne sont plus comptées.',
    since: (day: string) => `Visites comptées depuis le ${day}.`,
    hidden: 'Masquée',
    count: (count: string, one: boolean) => (one ? '1 visite' : `${count} visites`),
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
