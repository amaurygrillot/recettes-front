import { listsWords } from '../listsWords'

export const strings = {
  titles: { create: 'Nouvelle liste', edit: 'Modifier la liste' },
  picker: { title: 'Choisir un émoji', back: 'Retour au formulaire' },
  /** Said by the toast of the page the member comes back to. */
  resumed: 'Reconnecté. Ta liste est gardée.',
  photo: {
    hintCreate: 'La photo sera envoyée quand tu créeras la liste.',
    hintEdit: 'La photo est enregistrée dès que tu la choisis. « Annuler » ne la retire pas.',
    stillSending: 'Une photo est encore en cours d’envoi. Réessaie dans un instant.',
    sendingButton: 'Envoi de la photo…',
    removeTitle: (name: string) => `Retirer la photo de la liste «\u00a0${name}\u00a0»\u00a0?`,
    removeText:
      'Cette action est définitive : la photo est supprimée et ne pourra pas être remise. Les recettes de la liste ne changent pas.',
    removeCancel: 'Annuler',
    removeConfirm: 'Retirer la photo',
    createdWithout: (name: string) =>
      `Liste ${name} créée, sans sa photo. Tu pourras l’ajouter en modifiant la liste.`,
    notSent: 'Ta liste est créée, mais sa photo n’a pas pu être envoyée.',
    saved: 'Photo de la liste enregistrée.',
    resumed: {
      upload: 'Reconnecté. Ta photo n’a pas été envoyée : choisis-la de nouveau.',
      removal: 'Reconnecté. La photo n’a pas été retirée.',
      created: 'Reconnecté. Ta liste est créée : ajoute sa photo en modifiant la liste.',
    },
  },
  problems: {
    nameEmpty: 'Donne un nom à ta liste.',
    nameTooLong: 'Trop long : 100 caractères au plus.',
    nameRefused: 'Ce nom doit contenir au moins une lettre, un chiffre ou un émoji visible.',
    nameTaken: (existing: string) => `Tu as déjà une liste qui s’appelle ${existing}.`,
    nameTakenUnknown: 'Tu as déjà une liste avec ce nom.',
    limit: listsWords.limit,
    gone: 'Cette liste n’existe plus. Elle a été supprimée depuis un autre écran.',
    network: 'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    unexpected: 'Ta liste n’a pas pu être créée. Réessaie dans un instant.',
    unexpectedEdit: 'Ta liste n’a pas pu être enregistrée. Réessaie dans un instant.',
  },
}
