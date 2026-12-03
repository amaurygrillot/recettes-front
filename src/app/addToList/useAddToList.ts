import { createContext, use } from 'react'

/** Opens « Ajouter à une liste » for a recipe; told which button asked. */
export type OpenAddToList = (recipe: { id: string; title: string }, opener: HTMLElement) => void

/** The provider is in the app's frame; outside it (a screen under test) the button does nothing. */
export const AddToListContext = createContext<OpenAddToList>(() => undefined)

export function useAddToList(): OpenAddToList {
  return use(AddToListContext)
}

/** Whether the sheet is open, or a change of its is on its way: the page under it keeps what it shows. */
export const SheetOpenContext = createContext(false)

export function useSheetOpen(): boolean {
  return use(SheetOpenContext)
}
