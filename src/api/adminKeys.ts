/** What the administration reads: personal data, dropped with the session (`privateData.ts`). */
export const adminKeys = {
  all: ['admin'] as const,
  registrations: ['admin', 'registrations'] as const,
  admins: ['admin', 'admins'] as const,
  members: (filters: object) => ['admin', 'members', filters] as const,
  member: (id: string) => ['admin', 'member', id] as const,
  recipes: (filters: object) => ['admin', 'recipes', filters] as const,
  recipe: (id: string) => ['admin', 'recipe', id] as const,
  vocabularyUsage: ['admin', 'vocabulary-usage'] as const,
  dashboard: (period: object) => ['admin', 'dashboard', period] as const,
  visits: (period: object) => ['admin', 'visits', period] as const,
  visitedRecipes: (filters: object) => ['admin', 'visited-recipes', filters] as const,
  recipeVisits: (id: string, period: object) => ['admin', 'recipe-visits', id, period] as const,
  actions: (filters: object) => ['admin', 'actions', filters] as const,
}

/** What an administrator has under way and the server does not know yet: apart, so that reading again keeps it. */
export const ADMIN_DESK_KEY = ['admin-desk'] as const
