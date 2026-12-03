/** What is said of a picture being sent or refused, the same for a recipe's and a list's (L21, L24). */

// French writes the singular for 1.
const plural = (count: number, word: string) => `${count} ${count === 1 ? word : `${word}s`}`

/** « 12 secondes » under a minute, « 2 minutes » from there, rounded up. */
const longWait = (seconds: number) =>
  seconds < 60 ? plural(seconds, 'seconde') : plural(Math.ceil(seconds / 60), 'minute')

export const strings = {
  problems: {
    format: 'JPEG ou PNG uniquement',
    size: '8 Mo maximum',
    unreadable: 'Cette photo ne peut pas être lue ou est trop grande. Choisis-en une autre.',
    busy: 'Service momentanément saturé, réessaie',
    network: 'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    /** The server's delay; without one, no number is made up. */
    rateLimited: (seconds: number | undefined) =>
      seconds === undefined
        ? 'Trop d’envois d’affilée, réessaie dans un instant'
        : `Trop d’envois d’affilée, réessaie dans ${longWait(seconds)}`,
  },
  retry: 'Réessayer',
  /** On the button that waits: it counts down. */
  retryIn: (seconds: number) =>
    seconds < 60 ? `Réessayer dans ${seconds} s` : `Réessayer dans ${Math.ceil(seconds / 60)} min`,
  chooseAnother: 'Choisir une autre photo',
  cameraInput: 'Photo à prendre',
  galleryInput: 'Photos à envoyer',
}
