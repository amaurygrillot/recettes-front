import { ingredientLine } from '../../../../lib/ingredientLine'
import type { BaseYield } from '../../../../lib/quantityFactor'

// « × 2 » is never cut in two by the end of a line of text.
const times = (factor: string) => `×\u{a0}${factor}`

const isPeople = (word: string) => word.trim().toLowerCase() === 'personnes'

// The author's word is written as it was typed, whatever the number (see docs/quantity-scaling.md).
const amount = (count: number, exact: boolean, word: string) =>
  `${exact ? '' : 'environ '}${count} ${word}`

export const strings = {
  card: 'Adapter les quantités',
  tabs: {
    group: 'Adapter par',
    ratio: 'Ratio',
    /** The tab of the yield is named after the recipe's word: « Biscuits ». */
    yield: (word: string) => word.charAt(0).toLocaleUpperCase('fr') + word.slice(1),
  },
  counter: {
    /** « Nombre de personnes », « Nombre d'amuse-bouches »: elided as on an ingredient line. */
    label: (word: string) => {
      const { unit = '', name } = ingredientLine({ name: word, unit: 'Nombre' })
      return `${unit}${name}`
    },
    less: 'Un de moins',
    more: 'Un de plus',
    around: 'environ',
    /** The word beside the number, where room is short. */
    word: (word: string) => (isPeople(word) ? 'pers.' : word),
    refused: (min: number, max: number, count: number, exact: boolean, word: string) =>
      `De ${min} à ${max}. Les quantités restent pour ${amount(count, exact, word)}.`,
  },
  ratio: {
    label: 'Multiplier les quantités par',
    sign: '×',
    choices: 'Ratios courants',
    chips: [
      { ratio: 0.5, label: '× ½' },
      { ratio: 1.5, label: '× 1½' },
      { ratio: 2, label: '× 2' },
      { ratio: 3, label: '× 3' },
    ],
    refused: (factor: string) =>
      `De ${times('¼')} à ${times('10')}. Les quantités restent à ${times(factor)}.`,
  },
  summary: {
    byYield: ({ count, word }: BaseYield, factor: string) =>
      isPeople(word)
        ? `Prévue pour ${count} · ${times(factor)}`
        : `Base : ${count} ${word} · ${times(factor)}`,
    byRatio: (factor: string, count: number, exact: boolean, word: string) =>
      `${times(factor)} · soit ${amount(count, exact, word)}`,
    withoutYield: (factor: string) => `Quantités ${times(factor)}`,
  },
  reset: (baseCount: number | undefined) =>
    baseCount === undefined ? 'Revenir à × 1' : `Revenir à ${baseCount}`,
  kept: 'Réglage gardé de ta dernière visite.',
  warning: 'Les étapes, les temps de cuisson et la taille du moule ne sont pas adaptés.',
  announcement: {
    original: "Quantités d'origine.",
    forYield: (count: number, word: string) =>
      `Quantités adaptées pour ${amount(count, true, word)}.`,
    byRatio: (factor: string) => `Quantités multipliées par ${factor}.`,
  },
}
