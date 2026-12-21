export const strings = {
  title: 'Créer un compte',
  usernamePlaceholder: 'Ex. odile74',
  emailPlaceholder: 'prenom@exemple.fr',
  firstname: 'Prénom',
  firstnamePlaceholder: 'Ex. Odile',
  lastname: 'Nom',
  lastnamePlaceholder: 'Ex. Martin',
  optional: 'facultatif',
  submit: 'Créer mon compte',
  submitting: 'Création du compte…',
  // Next to the button that sends what the site will keep: the page that says what that is.
  privacy: 'Ce que le site garde de toi',
  hasAccount: 'Tu as déjà un compte ? Se connecter',
  // The back end named neither the username nor the address (409): a conflict all the same.
  conflictUnknown: "Ce nom d'utilisateur ou cette adresse e-mail est déjà utilisé.",
  welcome: {
    title: (username: string) => `Bienvenue, ${username}\u00a0!`,
    handwritten: 'on te garde une place.',
    // A new account waits for an administrator's approval before it can sign in.
    text: 'Ton compte est créé. Il doit encore être validé : tu pourras te connecter et ajouter tes propres recettes dès que ce sera fait.',
    waiting: 'En attendant, toutes les recettes sont à lire.',
    discover: 'Découvrir les recettes',
  },
} as const
