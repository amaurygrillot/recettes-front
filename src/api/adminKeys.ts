/** What the administration reads: personal data, dropped with the session (`privateData.ts`). */
export const adminKeys = {
  all: ['admin'] as const,
  registrations: ['admin', 'registrations'] as const,
  admins: ['admin', 'admins'] as const,
  members: (filters: object) => ['admin', 'members', filters] as const,
  member: (id: string) => ['admin', 'member', id] as const,
  actions: (filters: object) => ['admin', 'actions', filters] as const,
}

/** What an administrator has under way and the server does not know yet: apart, so that reading again keeps it. */
export const ADMIN_DESK_KEY = ['admin-desk'] as const
