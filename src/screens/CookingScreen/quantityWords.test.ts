import { describe, expect, it } from 'vitest'
import { ORIGINAL, type BaseYield, type QuantitySetting } from '../../lib/quantityFactor'
import { quantityWords } from './quantityWords'

const PEOPLE: BaseYield = { count: 4, word: 'personnes' }
const readable = (text: string | undefined) => text?.replace(/\s/g, ' ')

function words(base: BaseYield | undefined, setting: QuantitySetting) {
  const { forWhom, note } = quantityWords(base, setting)
  return { forWhom: readable(forWhom), note: readable(note) }
}

describe('quantityWords', () => {
  it('says for how many the amounts are, even as the recipe is written', () => {
    expect(words(PEOPLE, ORIGINAL)).toEqual({ forWhom: 'Pour 4 personnes', note: undefined })
  })

  it('says what is adapted and what is not, once a yield is chosen', () => {
    expect(words(PEOPLE, { kind: 'count', count: 6 })).toEqual({
      forWhom: 'Pour 6 personnes',
      note: 'Quantités pour 6 personnes (× 1,5). Les consignes, elles, sont celles de la recette pour 4.',
    })
  })

  it('says « environ » when a ratio does not give a whole yield', () => {
    expect(words(PEOPLE, { kind: 'ratio', ratio: 0.6 })).toEqual({
      forWhom: 'Pour environ 2 personnes',
      note: 'Quantités pour environ 2 personnes (× 0,6). Les consignes, elles, sont celles de la recette pour 4.',
    })
  })

  it('names the recipe’s own word', () => {
    expect(words({ count: 12, word: 'biscuits' }, { kind: 'count', count: 24 }).forWhom).toBe(
      'Pour 24 biscuits',
    )
  })

  it('speaks of the ratio alone for a recipe with no yield', () => {
    expect(words(undefined, { kind: 'ratio', ratio: 2 })).toEqual({
      forWhom: '× 2',
      note: 'Quantités × 2. Les consignes, elles, sont celles de la recette.',
    })
  })

  it('has nothing to say of a recipe with no yield that is not adapted', () => {
    expect(words(undefined, ORIGINAL)).toEqual({ forWhom: undefined, note: undefined })
  })
})
