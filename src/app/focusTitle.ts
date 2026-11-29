/**
 * The history state of a navigation that wants the page it reaches to start on its title: a list that was
 * just created, a list that was just deleted (the person comes back to « Mes listes »). Any other visit
 * (« Retour », a link) leaves the focus where the browser puts it.
 */
export const FOCUS_TITLE_STATE = { focusTitle: true } as const

export function wantsTitleFocus(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'focusTitle' in state &&
    state.focusTitle === true
  )
}
