export const strings = {
  titles: {
    search: 'Rechercher',
    mine: 'Mes recettes',
  },
  // The results page reached with nothing to search for (every filter taken off).
  invitation: {
    title: 'Que veux-tu cuisiner ?',
    description: 'Cherche une recette par son nom, ou choisis une catégorie ou un tag.',
    action: 'Lancer une recherche',
  },
  // What « Mes recettes » is locked on.
  locked: {
    mine: 'Mes recettes',
    // Said after it to assistive technology, which does not see the padlock.
    said: 'verrouillé',
  },
  states: {
    emptyMine: {
      title: 'Ajoute ta première recette',
      description: "Ici s'afficheront les recettes que tu écris, avec ou sans photo.",
      create: 'Créer ma première recette',
    },
    emptySearch: {
      title: 'Je n’ai rien trouvé…',
      descriptionFor: (query: string, hasFilters: boolean) =>
        hasFilters
          ? `Aucune recette ne contient « ${query} ». Essaie un seul mot, ou enlève un filtre.`
          : `Aucune recette ne contient « ${query} ». Essaie un seul mot.`,
      descriptionFilters:
        'Aucune recette ne correspond à ces filtres. Enlève-en un pour en voir davantage.',
      clearFilters: 'Effacer les filtres',
    },
  },
} as const
