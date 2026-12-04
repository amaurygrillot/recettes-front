import { describe, expect, it } from 'vitest'
import { readTypedQuantity } from './readTypedQuantity'

const ratios = { min: 0.25, max: 10 }
const counts = { min: 3, max: 120 }

describe('readTypedQuantity', () => {
  describe('a ratio', () => {
    it.each([
      ['2', 2],
      ['1,25', 1.25],
      ['1.25', 1.25],
      ['0,75', 0.75],
      [',5', 0.5],
      [' 3 ', 3],
      ['0,25', 0.25],
      ['10', 10],
      ['10,0', 10],
    ])('reads « %s »', (text, value) => {
      expect(readTypedQuantity(text, ratios, 'decimal')).toEqual({ kind: 'valid', value })
    })

    it.each(['', '   ', '1,', '0.', ',', '10,'])('waits for the rest of « %s »', (text) => {
      expect(readTypedQuantity(text, ratios, 'decimal')).toEqual({ kind: 'unfinished' })
    })

    // « 0,2 » may be on its way to « 0,25 ».
    it.each(['0', '0,2', '0,249'])('finds « %s » under the bounds', (text) => {
      expect(readTypedQuantity(text, ratios, 'decimal')).toEqual({ kind: 'below' })
    })

    // « 25, » is already too big: no decimal will bring it back.
    it.each(['25', '25,', '11.', '10,01', '11', '-2', 'deux', '1,2,3', '1e2', '× 2'])(
      'refuses « %s »',
      (text) => {
        expect(readTypedQuantity(text, ratios, 'decimal')).toEqual({ kind: 'refused' })
      },
    )
  })

  describe('a yield', () => {
    it.each([
      ['3', 3],
      ['24', 24],
      ['120', 120],
    ])('reads « %s »', (text, value) => {
      expect(readTypedQuantity(text, counts, 'whole')).toEqual({ kind: 'valid', value })
    })

    it('waits for a number in an empty field', () => {
      expect(readTypedQuantity('', counts, 'whole')).toEqual({ kind: 'unfinished' })
    })

    // « 2 » may be on its way to « 24 ».
    it.each(['0', '2'])('finds « %s » under the bounds', (text) => {
      expect(readTypedQuantity(text, counts, 'whole')).toEqual({ kind: 'below' })
    })

    it.each(['121', '2,5', '2.0', '-4', 'six'])('refuses « %s »', (text) => {
      expect(readTypedQuantity(text, counts, 'whole')).toEqual({ kind: 'refused' })
    })
  })
})
