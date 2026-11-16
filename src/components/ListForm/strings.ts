export const strings = {
  name: {
    label: 'Nom de la liste',
    placeholder: 'Ex. Noël, À tester…',
  },
  emoji: {
    label: 'Émoji',
    changeWord: 'Changer',
    /** The one name of the button: it says the emoji, which is read nowhere else. The name comes from the emoji data, loaded on demand. */
    change: (emojiName: string | undefined) =>
      emojiName === undefined ? 'Émoji, changer' : `Émoji : ${emojiName}, changer`,
  },
  actions: {
    cancel: 'Annuler',
    create: 'Créer la liste',
    creating: 'Création…',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    close: 'Fermer',
    seeLists: 'Voir mes listes',
  },
}
