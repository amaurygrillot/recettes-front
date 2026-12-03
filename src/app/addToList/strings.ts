/** « Ajouter à une liste » (L13, L14, L17), its texts word for word (L24). */
export const strings = {
  action: 'Ajouter à une liste',
  title: 'Ajouter à une liste',
  rows: 'Tes listes',
  rowName: (name: string, count: string) => `${name}, ${count.toLowerCase()}`,
  fullDetail: (count: string) => `${count} · Liste pleine`,
  fullName: (name: string, count: string) => `${name}, ${count.toLowerCase()}, liste pleine`,
  newList: 'Nouvelle liste',
  done: 'Terminé',
  backToLists: 'Retour à tes listes',
  createAndAdd: 'Créer et ajouter',
  willAdd: 'La recette y sera ajoutée tout de suite.',
  photoLater: 'Tu pourras ajouter une photo plus tard, en modifiant la liste.',
  added: (recipe: string, list: string) => `${recipe} ajoutée à ${list}.`,
  removed: (recipe: string, list: string) => `${recipe} retirée de ${list}.`,
  created: (list: string) => `${list} est créée : la recette y est ajoutée.`,
  createdEmpty: (list: string) =>
    `${list} est créée, mais la recette n’a pas pu y être ajoutée. Coche la case pour réessayer.`,
  addFailed: (list: string) =>
    `Pas ajoutée à ${list} : impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.`,
  removeFailed: (list: string) =>
    `Pas retirée de ${list} : impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.`,
  /** Where no row shows which list it was, before what the server asks (429, 503). */
  notAdded: (list: string) => `Pas ajoutée à ${list}.`,
  notRemoved: (list: string) => `Pas retirée de ${list}.`,
  listGone: (list: string) => `La liste «\u00a0${list}\u00a0» n’existe plus.`,
  listFull: (list: string) =>
    `${list} est pleine : 200 recettes au plus. Cette recette n’y est pas.`,
  none: {
    title: 'Aucune liste pour l’instant',
    description: 'Crée ta première liste : la recette y sera ajoutée tout de suite.',
  },
  /** Said from a card when the recipe was deleted meanwhile; its own page says it itself. */
  recipeGone: 'Cette recette n’existe plus.',
  reconnected: {
    box: 'Reconnecté. Touche de nouveau la case.',
    form: 'Reconnecté. Ta liste est gardée.',
  },
  /** On the login page, when the visitor was filing a recipe. */
  loginContext: (recipe: string) =>
    `Connecte-toi pour ranger «\u00a0${recipe}\u00a0» dans une liste.`,
}
