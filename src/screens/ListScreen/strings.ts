export const strings = {
  back: 'Retour à Mes listes',
  backDesktop: 'Mes listes',
  actions: {
    menu: 'Actions sur la liste',
    edit: 'Modifier la liste',
    delete: 'Supprimer la liste',
    editShort: 'Modifier',
    deleteShort: 'Supprimer',
  },
  loading: 'Chargement de la liste…',
  deleted: (name: string) => `Liste ${name} supprimée.`,
  deletionFailed: 'Suppression impossible. Vérifie ta connexion, puis réessaie.',
  retry: 'Réessayer',
  gone: 'Cette liste n’existe plus.',
  notFound: {
    title: 'Cette liste n’existe plus',
    description: 'Elle a peut-être été supprimée, ou le lien n’est plus le bon.',
    action: 'Voir mes listes',
  },
  failure: {
    network: {
      title: 'Pas de connexion pour le moment',
      description: 'Vérifie ta connexion internet, puis réessaie. Ta liste t’attend.',
    },
    other: {
      title: 'Impossible de charger la liste',
      description: 'Un souci de notre côté. Ta liste n’a pas disparu : réessaie dans un instant.',
    },
  },
}
