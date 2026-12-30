export const strings = {
  title: 'Se connecter',
  submit: 'Se connecter',
  submitting: 'Connexion…',
  register: 'Créer un compte',
  // Said in a different place from the field: it is the one answer of a refused login (401).
  rejected: "Le nom d'utilisateur ou le mot de passe est incorrect. Essaie encore.",
  // The right password, for an account an administrator has not approved yet (403).
  pendingApproval:
    "Ton compte n'est pas encore validé. Tu pourras te connecter dès qu'il le sera ; en attendant, toutes les recettes sont à lire.",
  usernameRequired: "Indique ton nom d'utilisateur.",
  passwordRequired: 'Indique ton mot de passe.',

  // The second step, for an account with a second factor.
  tooLate: 'Ça a pris trop longtemps. Tape de nouveau ton mot de passe.',
  passwordChanged: 'Ton mot de passe a changé. Tape un code pour te reconnecter.',
  code: {
    title: 'Ton code d’authentification',
    intro: 'Ouvre ton application d’authentification et recopie les 6 chiffres.',
  },
  recovery: {
    title: 'Un code de secours',
    intro: 'Tape l’un des 10 codes rangés à la mise en place. Il ne servira qu’une fois.',
    lost: 'J’ai tout perdu',
    left: (count: number) => {
      if (count === 0) return 'Il ne te reste plus aucun code de secours.'
      return `Il te reste ${count} ${count < 2 ? 'code' : 'codes'} de secours.`
    },
  },
  lost: {
    title: 'Plus aucun code ?',
    askAnAdministrator:
      'Demande à un admin de remettre à zéro ta double authentification. Il vérifiera d’abord que c’est bien toi, de vive voix.',
    then: 'Ensuite, tu te connecteras avec ton mot de passe.',
    back: 'Revenir à la connexion',
  },

  // An administrator without a second factor, once the server wants one.
  administrator: {
    title: 'Te voilà admin !',
    intro:
      'Un admin protège son compte avec un code, en plus du mot de passe. Prends ton téléphone : c’est l’affaire de deux minutes.',
    needed: 'Il faut',
    application: 'une application d’authentification\u00a0: Aegis, 2FAS, Google Authenticator…',
    start: 'Mettre en place mon code',
    starting: 'Un instant…',
    leave: 'Se déconnecter',
  },
  protected: {
    title: 'Ton compte est protégé',
    text: 'Tes dix codes de secours sont rangés. L’espace admin est sur ta page Compte, à la ligne « Administration ».',
    openAdministration: 'Ouvrir l’espace admin',
    home: 'Aller à l’accueil',
    goBack: 'Reprendre où tu en étais',
  },
} as const
