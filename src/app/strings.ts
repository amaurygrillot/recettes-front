// French writes the singular for 0 and 1.
const inSeconds = (seconds: number) => `${seconds} ${seconds < 2 ? 'seconde' : 'secondes'}`

export const strings = {
  appName: 'Il en reste un peu',
  loading: 'Chargement…',

  navigation: {
    // Two landmarks exist in the page (the phone's bar and the desktop's), only one is displayed.
    phoneLabel: 'Navigation principale',
    desktopLabel: 'Navigation principale, ordinateur',
    homeLink: "Il en reste un peu, retour à l'accueil",
    home: 'Accueil',
    search: 'Rechercher',
    myRecipes: 'Mes recettes',
    account: 'Compte',
    login: 'Se connecter',
    // One name for the « + » whether it shows its text or only the plus (a visible label has to be
    // part of the accessible name, and the name should not change as the page scrolls).
    newRecipe: 'Nouvelle recette',
    searchField: 'Chercher une recette',
    searchList: (name: string) => `Chercher dans ${name}`,
    searchListPlaceholder: (name: string) => `Chercher dans ${name}…`,
    clearSearch: 'Effacer la recherche',
  },

  sessionExpired: {
    title: 'Ta session a expiré.',
    description: 'Reconnecte-toi pour continuer : tu reviendras ici, là où tu en étais.',
    // What a screen keeps, when it says so (`useSessionNotice`).
    notices: {
      'list-form':
        'Ta liste est gardée. Reconnecte-toi pour continuer : tu reviendras ici, avec le nom et l’émoji tels quels.',
      'list-photo-lost':
        'Ta liste est gardée, mais pas ta photo. Reconnecte-toi pour continuer : tu reviendras ici, avec le nom et l’émoji tels quels. Tu pourras choisir la photo de nouveau.',
      'list-photo-created':
        'Ta liste est créée, mais pas sa photo. Reconnecte-toi pour continuer : tu reviendras sur ta liste.',
      'list-photo-upload':
        'Reconnecte-toi pour continuer : tu reviendras ici. Ta photo n’a pas été envoyée : la photo de la liste est toujours la précédente.',
      'list-photo-removal':
        'Reconnecte-toi pour continuer : tu reviendras ici. La photo n’a pas été retirée.',
      lists: 'Reconnecte-toi pour continuer : tu reviendras sur Mes listes.',
      'account-deletion':
        'Ton compte n’a pas été supprimé. Reconnecte-toi pour continuer : tu reviendras sur ta page Compte.',
      'add-to-list':
        'Reconnecte-toi pour continuer : tu reviendras sur la recette. La case que tu venais de toucher n’a pas été enregistrée.',
    },
    reconnect: 'Se reconnecter',
  },

  // On top of the login form, when the app sent the member there because the server ended their
  // sessions (`loginNotice.ts`).
  loginNotices: {
    'password-changed': 'Ton mot de passe a changé : reconnecte-toi.',
    'signed-out-everywhere':
      'Tes sessions sont fermées sur tous tes appareils, celui-ci compris. Reconnecte-toi quand tu veux.',
  },

  routeError: {
    title: "Cette page n'a pas pu s'afficher",
    description: "Quelque chose s'est mal passé de notre côté. Réessaie, ou retourne à l'accueil.",
    retry: 'Réessayer',
    backHome: "Retour à l'accueil",
  },

  // The stack of notifications.
  notifications: 'Notifications',
  retry: 'Réessayer',

  // What the entry screens (sign-in, registration, forgotten and new password) say the same way.
  auth: {
    back: 'Retour',
    backToLogin: 'Retour à la connexion',
    forgotPassword: 'Mot de passe oublié ?',
    usernameLabel: "Nom d'utilisateur",
    usernameHint: '3 à 50 caractères',
    usernameRequired: "Indique ton nom d'utilisateur.",
    usernameTooShort: 'Au moins 3 caractères.',
    usernameTooLong: 'Au plus 50 caractères.',
    // A first or last name.
    nameTooLong: 'Au plus 100 caractères.',
    // What a 409 says, on the field it is about (registration and account changes).
    conflict: {
      username: "Ce nom d'utilisateur est déjà pris.",
      email: 'Cette adresse e-mail est déjà utilisée.',
    },
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'prenom@exemple.fr',
    emailRequired: 'Indique ton adresse e-mail.',
    emailInvalid: "Cette adresse e-mail n'a pas l'air valide. Exemple : prenom@exemple.fr",
    passwordLabel: 'Mot de passe',
    // The rule is also its own error: same words, another state.
    passwordRule: '12 caractères minimum',
    passwordTooLong: 'Trop long : 72 caractères au plus, moins avec des accents.',
    // The typed 400 `common-password`, on the field of the new password.
    passwordCommon: 'Ce mot de passe fait partie des plus utilisés : choisis-en un autre.',
  },

  // In place of the title of a recipe an administrator hid from the member.
  unavailableRecipe: 'Recette indisponible',
  // An administrator acts on somebody else's recipe, and the server wants a code.
  recipeCode: {
    deletion: {
      title: 'Un code pour confirmer',
      text: 'Cette recette n’est pas la tienne. Tape un code pour la supprimer.',
      confirm: 'Supprimer la recette',
    },
    change: {
      title: 'Un code pour confirmer',
      text: 'Cette recette n’est pas la tienne. Tape un code pour enregistrer tes changements.',
      confirm: 'Enregistrer',
    },
  },
  // What a failed call means for the person, one sentence per cause (api/failure.ts).
  failures: {
    network: 'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    invalidRequest: 'Certaines informations ne sont pas valides. Vérifie ta saisie, puis réessaie.',
    unauthorized: 'Connecte-toi pour continuer.',
    forbidden: "Tu n'as pas le droit de faire cette action.",
    twoFactorSetupRequired:
      'Protège d’abord ton compte : page Compte, puis « Double authentification ».',
    adminClosed: 'L’espace admin s’est refermé. Tape un nouveau code, puis réessaie.',
    codeRefused: 'Ce code ne marche pas, ou il a déjà servi. Recommence avec le suivant.',
    notFound: "Cet élément n'existe pas ou a été supprimé.",
    codeRequired: 'Il faut maintenant un code de ton application. Tape-le, puis réessaie.',
    conflict: 'Cet élément existe déjà.',
    twoFactorNotActive: 'La double authentification est déjà désactivée.',
    twoFactorMandatory: 'Tu es admin : la double authentification est obligatoire.',
    payloadTooLarge: 'Ce fichier est trop lourd. Choisis une photo de 8 Mo au plus.',
    rateLimited: (seconds: number | undefined) =>
      seconds === undefined
        ? 'Tu vas un peu vite. Réessaie dans un instant.'
        : `Tu vas un peu vite. Réessaie dans ${inSeconds(seconds)}.`,
    twoFactorUnavailable:
      'La double authentification n’est pas encore disponible sur ce site. Réessaie dans quelques jours.',
    unavailable: (seconds: number | undefined) =>
      seconds === undefined
        ? 'Le serveur est très sollicité. Réessaie dans un instant.'
        : `Le serveur est très sollicité. Réessaie dans ${inSeconds(seconds)}.`,
    serverError: 'Le serveur a rencontré un problème. Réessaie dans un moment.',
    unexpected: "Quelque chose s'est mal passé. Réessaie.",
  },

  // A list of recipes that cannot be loaded (home and search): having no connection is the one
  // cause the design words in its own way; any other uses the sentence of its cause.
  feedFailures: {
    network: {
      title: 'Je fais une petite sieste',
      description:
        "Pas de connexion pour le moment. Vérifie ta connexion internet, puis réessaie. Tes recettes t'attendent.",
    },
    otherTitle: 'Impossible de charger les recettes',
    nextPage: 'Impossible de charger la suite.',
  },
  // The two legal pages and the footer that leads to them. The placeholders are shared by both pages.
  legal: {
    footerLabel: 'Informations légales',
    privacy: 'Confidentialité',
    legalNotice: 'Mentions légales',
    siteAddress: 'mijotine.fr',
    // A private individual who publishes without a professional purpose may keep their name and address off
    // the page and give them to the host only (LCEN, article 6-III-2): docs/legal-pages.md.
    editor:
      'une personne seule, à titre privé et non professionnel, dont l’identité a été confiée à l’hébergeur (LCEN, article 6-III-2)',
    contactEmail: 'ilenresteunpeu.recettes@gmail.com',
    host: {
      name: 'Hostinger International Ltd',
      address: '61 Lordou Vironos Street, 6023 Larnaca, Chypre',
      // Hostinger publishes no phone number for this company: its contact page instead.
      contactPage: 'hostinger.com/contacts',
      serverPlace: 'Paris (France)',
    },
    mailProvider: 'Gmail (Google)',
  },
} as const
