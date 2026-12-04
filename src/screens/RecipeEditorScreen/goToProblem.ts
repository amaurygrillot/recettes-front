import type { ProblemAnchor } from './problems'

/** The section each kind of problem is found in; `fields` can be anywhere, so it is looked for in the whole form. */
const SECTION_OF: Record<Exclude<ProblemAnchor, 'fields'>, string> = {
  title: 'informations',
  categories: 'categories',
  yield: 'recipe-yield',
  ingredients: 'ingredients',
  steps: 'steps',
}

const CONTROLS = 'input, textarea, select, button, [contenteditable="true"]'

/**
 * Takes the person to a problem of the summary: scrolls to the first field that says it is invalid in
 * that part of the page and puts the focus there. A part that has no field to point at (nothing
 * chosen yet) gets its first control, so the keyboard lands where the work is. An optional block
 * (`data-optional`) is only gone to by its own link.
 */
export function goToProblem(anchor: ProblemAnchor): void {
  const region = anchor === 'fields' ? document : document.getElementById(SECTION_OF[anchor])
  const firstOf = (selector: string) =>
    [...(region?.querySelectorAll<HTMLElement>(selector) ?? [])].find(
      (element) => anchor === 'yield' || element.closest('[data-optional]') === null,
    )
  const target = firstOf('[aria-invalid="true"]') ?? firstOf(CONTROLS)
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  target?.focus({ preventScroll: true })
}
