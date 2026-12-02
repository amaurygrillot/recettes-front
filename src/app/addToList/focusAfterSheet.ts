/** The buttons that open « Ajouter à une liste », in the order of the page. */
const buttons = () => [...document.querySelectorAll<HTMLElement>('[data-add-to-list]')]

/** The page's title, made able to take the focus where the page did not. */
function pageTitle(): HTMLElement | null {
  const title = document.querySelector<HTMLElement>('main h1')
  if (title !== null && !title.hasAttribute('tabindex')) title.tabIndex = -1
  return title
}

/**
 * Where the focus goes as « Ajouter à une liste » closes: back to what opened it; when nothing did (it
 * reopened by itself), to the recipe's button, which brings its card into view. When the recipe has left
 * the list on show its card is about to go: the button of the next card, else of the one before. The
 * page's title when there is none of these.
 */
export function focusAfterSheet(
  opener: HTMLElement | null,
  recipeId: string,
  cardLeaves: boolean,
): HTMLElement | null {
  const all = buttons()
  const at = all.findIndex((button) => button.dataset.addToList === recipeId)
  if (cardLeaves) {
    if (at < 0) return pageTitle()
    return all[at + 1] ?? all[at - 1] ?? pageTitle()
  }
  if (opener?.isConnected === true) return opener
  return all[at] ?? pageTitle()
}
