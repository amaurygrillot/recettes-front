import { classNames } from '../../../lib/classNames'

/**
 * The column of the step-by-step mode, from a tablet: 560 px, 680 px on a desktop, centred; it moves towards the
 * left when the ingredients panel is open beside it.
 */
export const cookingColumn = (besidePanel: boolean) =>
  classNames('mx-auto w-full max-w-140 desktop:max-w-170', besidePanel && 'tablet:ml-4')
