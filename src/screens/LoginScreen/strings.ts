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
  tooLate: 'Le code est arrivé trop tard. Tape de nouveau ton mot de passe.',
  passwordChanged: 'Ton mot de passe a changé. Tape un code pour te reconnecter.',
  code: {
    title: 'Ton code d’authentification',
    intro: 'Ouvre ton application d’authentification et recopie les 6 chiffres.',
    other: 'Utiliser un code de secours',
  },
  recovery: {
    title: 'Un code de secours',
    intro: 'Tape l’un des 10 codes rangés à la mise en place. Il ne servira qu’une fois.',
    label: 'Code de secours',
    placeholder: 'xxxx-xxxx',
    other: 'Revenir au code de l’application',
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
} as const
