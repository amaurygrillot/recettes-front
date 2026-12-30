/** The media queries behind the theme's breakpoints, for the few places that choose a component by screen width. */

/** From a tablet: wider margins, labelled buttons (`--breakpoint-tablet` in the theme). */
export const TABLET_QUERY = '(min-width: 600px)'

/** From a desktop: the bar at the top and the wide layouts (`--breakpoint-desktop`). */
export const DESKTOP_QUERY = '(min-width: 1024px)'

/** Where a table fits beside the column of the administration (`--breakpoint-wide`); narrower, its lines are cards. */
export const WIDE_QUERY = '(min-width: 1200px)'

/** A finger rather than a mouse: what has a camera to take a photo with, whatever its width. */
export const COARSE_POINTER_QUERY = '(pointer: coarse)'

/** From the usual phone: only the narrowest ones are laid out differently (`--breakpoint-phone`). */
export const PHONE_QUERY = '(min-width: 360px)'

/** Whoever asked their device for less movement: a scroll the app starts jumps instead of gliding. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
