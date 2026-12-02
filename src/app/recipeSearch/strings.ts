// French writes the singular for 0 and 1.
const recipes = (count: number) => `${count} ${count < 2 ? 'recette' : 'recettes'}`

/** The words of a search, wherever it is made: the results page, « Mes recettes », a list's page, the overlay. */
export const strings = {
  field: {
    landmark: 'Recherche de recettes',
    limit: (max: number) => `${max} caractères au maximum.`,
    counter: (typed: number, max: number) => `${typed} / ${max}`,
  },
  results: {
    count: recipes,
    searching: 'Recherche…',
    loading: 'Chargement des recettes…',
    // A heading for the cards, which are level 3 under the page's level 1.
    heading: 'Résultats',
    retry: 'Réessayer',
  },
  sort: {
    options: {
      recent: 'Plus récentes',
      modified: 'Récemment modifiées',
      'title-asc': 'Titre A → Z',
      'title-desc': 'Titre Z → A',
      'added-recent': 'Ajoutées récemment',
      'added-first': 'Ajoutées en premier',
    },
  },
  overlay: {
    title: 'Rechercher',
    search: 'Rechercher',
  },
  filters: {
    title: 'Filtres',
    sections: 'Sections des filtres',
    sectionActive: (label: string, count: number) =>
      `${label}, ${count} ${count < 2 ? 'choix actif' : 'choix actifs'}`,
    reset: 'Réinitialiser',
    category: {
      legend: 'Catégorie',
      searchLabel: 'Chercher une catégorie',
      suggestions: 'Suggestions de catégories',
      noResult: (typed: string) => `Aucune catégorie pour « ${typed} »`,
      all: 'Toutes les catégories',
      expand: (name: string) => `Déplier ${name}`,
      collapse: (name: string) => `Replier ${name}`,
    },
    tags: {
      legend: 'Tags',
      searchLabel: 'Chercher un tag',
      suggestions: 'Suggestions de tags',
      noResult: (typed: string) => `Aucun tag pour « ${typed} »`,
      none: 'Aucun tag choisi : toutes les recettes sont retenues.',
      all: 'Recettes avec tous ces tags.',
      limit: (max: number) => `${max} tags au maximum.`,
    },
    ingredients: {
      legend: 'Ingrédients',
      searchLabel: 'Chercher un ingrédient',
      suggestions: 'Suggestions d’ingrédients',
      noResult: (typed: string) => `Aucun ingrédient pour « ${typed} »`,
      searchFailed:
        'La recherche d’ingrédients ne marche pas pour le moment. Réessaie dans un instant.',
      chosen: 'Ingrédients choisis',
      remove: (name: string) => `Retirer l’ingrédient ${name}`,
      none: 'Aucun ingrédient choisi : toutes les recettes sont retenues.',
      all: 'Recettes avec tous ces ingrédients.',
      limit: (max: number) => `${max} ingrédients au maximum.`,
    },
    author: {
      legend: 'Auteur',
      label: "Nom de l'auteur",
      placeholder: 'Ex. Odile',
      hint: 'Une partie du nom suffit.',
    },
    // In the 270 px column of a desktop the full sentence does not fit the field.
    searchShort: 'Chercher…',
    loadingOptions: 'Chargement des filtres…',
    optionsFailed: 'Les filtres ne se sont pas chargés.',
    retryOptions: 'Réessayer',
  },
  active: {
    // Said before the name of the list a search is locked on.
    lockedList: 'Liste verrouillée :',
    removeFilter: (label: string) => `Retirer le filtre ${label}`,
    byAuthor: (name: string) => `Par ${name}`,
  },
} as const
