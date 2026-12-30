/**
 * What an administrator with a second factor adds to a dangerous action, or to act on somebody else's recipe. Without it the back end answers
 * a `403` typed `two-factor-code-required`: that is how a screen knows it has to ask.
 */
export function codeHeader(code: string | undefined) {
  return code === undefined ? {} : { header: { 'X-Two-Factor-Code': code } }
}
