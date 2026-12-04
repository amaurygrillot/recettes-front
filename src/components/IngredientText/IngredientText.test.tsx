import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ingredientLine, type IngredientLineInput } from '../../lib/ingredientLine'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { IngredientText } from './IngredientText'

function show(input: IngredientLineInput, factor: number) {
  const { container } = render(<IngredientText line={ingredientLine(input)} factor={factor} />)
  const text = (element: Element | null) => element?.textContent.replace(/\s+/g, ' ').trim()
  return {
    container,
    line: () => text(container),
    // <mark> is how an adapted amount is highlighted; it has no role to be found by.
    marked: () => text(container.querySelector('mark')),
    bold: () => text(container.querySelector('b')),
  }
}

const FLOUR = { name: 'farine', quantity: 250, unit: 'g', abbreviated: true }

describe('IngredientText', () => {
  describe('at × 1', () => {
    it('writes the line as its author did, the quantity in bold and nothing highlighted', () => {
      const shown = show({ ...FLOUR, note: 'tamisée' }, 1)

      expect(shown.line()).toBe('250 g de farine tamisée')
      expect(shown.bold()).toBe('250')
      expect(shown.marked()).toBeUndefined()
    })
  })

  describe('adapted', () => {
    it('highlights the new amount with its abbreviated unit', () => {
      const shown = show(FLOUR, 1.5)

      expect(shown.line()).toBe('375 g de farine')
      expect(shown.marked()).toBe('375 g')
      expect(shown.bold()).toBe('375')
    })

    it('highlights only the number when the unit is a word', () => {
      const shown = show({ name: 'sel', quantity: 1, unit: 'pincée' }, 2)

      expect(shown.line()).toBe('2 pincée de sel')
      expect(shown.marked()).toBe('2')
    })

    it('keeps « d’ » before a vowel', () => {
      const shown = show(
        { name: 'eau froide', quantity: 3, unit: 'c. à soupe', abbreviated: true },
        1.5,
      )

      expect(shown.line()).toBe("4,5 c. à soupe d'eau froide")
      expect(shown.marked()).toBe('4,5 c. à soupe')
    })

    // The name stays as its author typed it, whatever the amount.
    it('highlights a count and leaves the name as it was written', () => {
      const shown = show({ name: 'œuf', quantity: 1, note: 'à température' }, 2)

      expect(shown.line()).toBe('2 œuf à température')
      expect(shown.marked()).toBe('2')
    })

    it('leaves a line with no quantity alone', () => {
      const shown = show({ name: 'Sel', note: 'selon le goût' }, 2)

      expect(shown.line()).toBe('Sel selon le goût')
      expect(shown.marked()).toBeUndefined()
    })

    it('has no accessibility violation', async () => {
      const shown = show(FLOUR, 2)

      await expectNoAccessibilityViolations(shown.container)
    })
  })
})
