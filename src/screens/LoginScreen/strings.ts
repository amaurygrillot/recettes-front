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
} as const
