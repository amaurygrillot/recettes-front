/** Left in the link to a member by « Nommer un admin »: their page opens on the question. */
export const NAMING = { naming: true } as const

export function isNaming(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'naming' in state && state.naming === true
}
