import { formatWait } from '../../lib/formatWait'

const MINUTE = 60
const HOUR = 60 * MINUTE

/** « dans 5 minutes »: rounded up, so that coming back then works. */
function inAWhile(seconds: number): string {
  if (seconds < HOUR) {
    const minutes = Math.ceil(seconds / MINUTE)
    return `dans ${minutes} ${minutes < 2 ? 'minute' : 'minutes'}`
  }
  const hours = Math.ceil(seconds / HOUR)
  return `dans ${hours} ${hours < 2 ? 'heure' : 'heures'}`
}

export const strings = {
  // The server gives one answer for both (docs/two-factor.md of the back end).
  refused:
    'Ce code ne marche pas, ou il a déjà servi. Attends le suivant, et vérifie l’heure de ton téléphone.',
  recoveryRefused: 'Ce code de secours ne marche pas, ou il a déjà servi.',
  tooManyTries: (retryAfterSeconds: number | undefined) =>
    `Trop d’essais. Réessaie ${retryAfterSeconds === undefined ? 'plus tard' : inAWhile(retryAfterSeconds)}.`,
  submit: 'Valider',
  submitIn: (label: string, seconds: number) => `${label} dans ${formatWait(seconds)}`,
  submitting: 'Vérification…',
  recoveryLabel: 'Code de secours',
  recoveryPlaceholder: 'xxxx-xxxx',
  useRecovery: 'Utiliser un code de secours',
  useApplication: 'Revenir au code de l’application',
  cancel: 'Annuler',
} as const
