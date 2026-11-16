export const strings = {
  titles: { create: 'Nouvelle liste', edit: 'Modifier la liste' },
  picker: { title: 'Choisir un émoji', back: 'Retour au formulaire' },
  /** Said by the toast of the page the member comes back to. */
  resumed: 'Reconnecté. Ta liste est gardée.',
  problems: {
    nameEmpty: 'Donne un nom à ta liste.',
    nameTooLong: 'Trop long : 100 caractères au plus.',
    nameRefused: 'Ce nom doit contenir au moins une lettre, un chiffre ou un émoji visible.',
    nameTaken: (existing: string) => `Tu as déjà une liste qui s’appelle ${existing}.`,
    nameTakenUnknown: 'Tu as déjà une liste avec ce nom.',
    limit: 'Tu as atteint la limite de 50 listes. Supprime une liste pour en créer une nouvelle.',
    gone: 'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
    network: 'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    unexpected: 'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
    unexpectedEdit: 'Ta liste n’a pas pu être enregistrée. Réessaie dans un instant.',
  },
}
