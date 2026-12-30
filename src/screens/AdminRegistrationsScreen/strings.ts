const days = (count: number) => `${count} ${count < 2 ? 'jour' : 'jours'}`

export const strings = {
  title: 'Comptes en attente',
  loading: 'Chargement des comptes en attente…',
  failure: 'La liste ne se charge pas.',
  signedUp: (daysAgo: number) => {
    if (daysAgo <= 0) return 'aujourd’hui'
    return daysAgo === 1 ? 'hier' : `il y a ${days(daysAgo)}`
  },
  signedUpLine: (when: string) => `Inscrit ${when}`,
  // The server deletes an account nobody approved after thirty days.
  purgedLine: (daysLeft: number) =>
    daysLeft <= 0 ? 'Purgé aujourd’hui' : `Purgé dans ${days(daysLeft)}`,
  purged: (daysLeft: number) => (daysLeft <= 0 ? 'aujourd’hui' : days(daysLeft)),
  approve: 'Valider',
  approveName: (username: string) => `Valider ${username}`,
  reject: 'Refuser',
  rejectName: (username: string) => `Refuser ${username}`,
  empty: {
    title: 'Personne n’attend.',
    description: 'Tu recevras un e-mail à la prochaine inscription.',
  },
  selection: {
    count: (count: number) => `${count} ${count < 2 ? 'compte choisi' : 'comptes choisis'}`,
    approve: 'Valider la sélection',
    choose: (username: string) => `Choisir ${username}`,
  },
  columns: {
    choice: 'Choix',
    member: 'Membre',
    email: 'E-mail',
    signedUp: 'Inscrit',
    purged: 'Purgé dans',
    actions: 'Actions',
  },
  rejection: {
    title: (username: string) => `Refuser le compte ${username} ?`,
    text: 'Le compte est supprimé tout de suite. La personne pourra se réinscrire avec la même adresse.',
    confirm: 'Refuser le compte',
    pending: 'Suppression…',
    cancel: 'Annuler',
    done: (username: string) => `Le compte ${username} est refusé.`,
  },
} as const
