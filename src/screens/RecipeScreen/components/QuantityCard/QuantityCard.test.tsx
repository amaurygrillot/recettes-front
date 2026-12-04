import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ORIGINAL, type BaseYield, type QuantitySetting } from '../../../../lib/quantityFactor'
import { expectNoAccessibilityViolations } from '../../../../test/expectNoAccessibilityViolations'
import { QuantityCard, type QuantityCardProps } from './QuantityCard'

const PEOPLE: BaseYield = { count: 4, word: 'personnes' }
const BISCUITS: BaseYield = { count: 12, word: 'biscuits' }
const WARNING = 'Les étapes, les temps de cuisson et la taille du moule ne sont pas adaptés.'
const KEPT = 'Réglage gardé de ta dernière visite.'

type Opening = Partial<Omit<QuantityCardProps, 'onChange'>>

/** The card as the page uses it: the page holds the setting. */
function Page({
  onChange,
  setting: initial = ORIGINAL,
  ...props
}: Opening & Pick<QuantityCardProps, 'onChange'>) {
  const [setting, setSetting] = useState<QuantitySetting>(initial)
  return (
    <QuantityCard
      recipeYield={PEOPLE}
      restored={false}
      {...props}
      setting={setting}
      onChange={(next) => {
        onChange(next)
        setSetting(next)
      }}
    />
  )
}

function open(opening: Opening = {}) {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const view = render(<Page {...opening} onChange={onChange} />)
  return { ...view, user, onChange }
}

const withoutYield = () => open({ recipeYield: undefined })
const counter = (label = 'Nombre de personnes') => screen.getByRole('textbox', { name: label })
const ratioField = () => screen.getByRole('textbox', { name: 'Multiplier les quantités par' })
const button = (name: string) => screen.getByRole('button', { name })
const tab = (name: string) =>
  within(screen.getByRole('group', { name: 'Adapter par' })).getByRole('button', { name })
const chip = (name: string) =>
  within(screen.getByRole('group', { name: 'Ratios courants' })).getByRole('button', { name })
const pressedChips = () =>
  within(screen.getByRole('group', { name: 'Ratios courants' })).queryAllByRole('button', {
    pressed: true,
  })

describe('QuantityCard', () => {
  describe('on a recipe as it is written', () => {
    it('offers the yield first, then the ratio, with nothing to undo', () => {
      open()

      expect(tab('Personnes')).toHaveAttribute('aria-pressed', 'true')
      expect(tab('Ratio')).toHaveAttribute('aria-pressed', 'false')
      expect(counter()).toHaveValue('4')
      expect(screen.getByText('pers.')).toBeVisible()
      expect(counter()).toHaveAccessibleDescription('pers.')
      expect(screen.queryByRole('button', { name: /^Revenir/ })).not.toBeInTheDocument()
      expect(screen.queryByText(WARNING)).not.toBeInTheDocument()
      expect(screen.queryByText(KEPT)).not.toBeInTheDocument()
      expect(screen.queryByText(/^Quantités/)).not.toBeInTheDocument()
    })

    it('has no accessibility violation', async () => {
      const { container } = open()

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('by the yield', () => {
    it('adds one at a time, and says what changed and what did not', async () => {
      const { user, onChange } = open()

      await user.click(button('Un de plus'))
      await user.click(button('Un de plus'))

      expect(counter()).toHaveValue('6')
      expect(onChange).toHaveBeenLastCalledWith({ kind: 'count', count: 6 })
      expect(screen.getByText('Prévue pour 4 · × 1,5')).toBeVisible()
      expect(button('Revenir à 4')).toBeVisible()
      expect(screen.getByText(WARNING)).toBeVisible()
      expect(screen.getByText('Quantités adaptées pour 6 personnes.')).toHaveRole('status')
    })

    it('stops at the smallest yield, a quarter of the recipe', async () => {
      const { user } = open()

      await user.click(button('Un de moins'))
      await user.click(button('Un de moins'))
      await user.click(button('Un de moins'))

      expect(counter()).toHaveValue('1')
      expect(button('Un de moins')).toBeDisabled()
      expect(screen.getByText('Prévue pour 4 · × 0,25')).toBeVisible()
    })

    it('stops at ten times the recipe', () => {
      open({ setting: { kind: 'count', count: 40 } })

      expect(button('Un de plus')).toBeDisabled()
      expect(button('Un de moins')).toBeEnabled()
    })

    it('takes a typed number as it is typed, replacing the one that was there', async () => {
      const { user, onChange } = open()

      await user.click(counter())
      await user.keyboard('14')

      expect(counter()).toHaveValue('14')
      expect(onChange.mock.calls).toEqual([
        [{ kind: 'count', count: 1 }],
        [{ kind: 'count', count: 14 }],
      ])
      expect(screen.getByText('Prévue pour 4 · × 3,5')).toBeVisible()
    })

    it('keeps the last amounts when the number goes out of bounds, and says so', async () => {
      const { user, onChange } = open()

      await user.click(counter())
      await user.keyboard('50')

      expect(counter()).toHaveValue('50')
      expect(counter()).toBeInvalid()
      expect(counter()).toHaveAccessibleDescription(
        'pers. De 1 à 40. Les quantités restent pour 5 personnes.',
      )
      expect(onChange).toHaveBeenLastCalledWith({ kind: 'count', count: 5 })
      expect(screen.getByText('Prévue pour 4 · × 1,25')).toBeVisible()
    })

    it('shows the number in use again when the field is left empty', async () => {
      const { user, onChange } = open()

      await user.clear(counter())
      expect(counter()).toHaveValue('')
      await user.tab()

      expect(counter()).toHaveValue('4')
      expect(counter()).toBeValid()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('closes the keyboard with Enter', async () => {
      const { user } = open()

      await user.click(counter())
      await user.keyboard('6{Enter}')

      expect(counter()).not.toHaveFocus()
      expect(counter()).toHaveValue('6')
    })

    it('brings the recipe back, and keeps the focus in the card', async () => {
      const { user, onChange } = open({ setting: { kind: 'count', count: 6 } })

      await user.click(button('Revenir à 4'))

      expect(onChange).toHaveBeenLastCalledWith(ORIGINAL)
      expect(counter()).toHaveValue('4')
      expect(screen.queryByText(WARNING)).not.toBeInTheDocument()
      expect(screen.getByRole('group', { name: 'Adapter les quantités' })).toHaveFocus()
      expect(screen.getByText("Quantités d'origine.")).toHaveRole('status')
    })

    it('says the amounts are back when « − » returns to the recipe as written', async () => {
      const { user } = open()

      await user.click(button('Un de plus'))
      await user.click(button('Un de moins'))

      expect(screen.getByText("Quantités d'origine.")).toHaveRole('status')
    })

    // A button that goes inactive would drop the focus to the top of the page.
    it.each([
      ['Un de moins', 'Un de plus', 3, '1'],
      ['Un de plus', 'Un de moins', 38, '40'],
    ])(
      'hands the focus from « %s » to « %s » at the bound',
      async (pressed, other, from, bound) => {
        const { user } = open({ setting: { kind: 'count', count: from } })
        button(pressed).focus()

        await user.keyboard('{Enter}')
        expect(button(pressed)).toHaveFocus()
        await user.keyboard('{Enter}')

        expect(counter()).toHaveValue(bound)
        expect(button(other)).toHaveFocus()
      },
    )

    it('forgets a refused number when the recipe is brought back', async () => {
      const { user } = open()
      await user.click(counter())
      await user.keyboard('50')

      await user.click(button('Revenir à 4'))

      expect(counter()).toHaveValue('4')
      expect(counter()).toBeValid()
      expect(screen.queryByText(/De 1 à 40/)).not.toBeInTheDocument()
    })

    it('forgets a refused number when « − » or « + » is used', async () => {
      const { user } = open()
      await user.click(counter())
      await user.keyboard('50')

      await user.click(button('Un de plus'))

      expect(counter()).toHaveValue('6')
      expect(counter()).toBeValid()
    })

    it('has no accessibility violation once adapted or refused', async () => {
      const { user, container } = open({ restored: true, setting: { kind: 'count', count: 6 } })
      await expectNoAccessibilityViolations(container)

      await user.click(counter())
      await user.keyboard('50')

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('by a yield in the recipe’s own word', () => {
    it('names the tab, the counter and the summary after it', async () => {
      const { user } = open({ recipeYield: BISCUITS })

      expect(tab('Biscuits')).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByText('biscuits')).toBeVisible()
      await user.click(counter('Nombre de biscuits'))
      await user.keyboard('24')

      expect(screen.getByText('Base : 12 biscuits · × 2')).toBeVisible()
      expect(button('Revenir à 12')).toBeVisible()
      expect(screen.getByText('Quantités adaptées pour 24 biscuits.')).toHaveRole('status')
    })

    it('waits for the second digit before complaining', async () => {
      const { user, onChange } = open({ recipeYield: BISCUITS })

      await user.click(counter('Nombre de biscuits'))
      await user.keyboard('2')

      expect(counter('Nombre de biscuits')).toBeValid()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('says so once the field is left on a number too small', async () => {
      const { user } = open({ recipeYield: BISCUITS })

      await user.click(counter('Nombre de biscuits'))
      await user.keyboard('2')
      await user.tab()

      expect(counter('Nombre de biscuits')).toBeInvalid()
      expect(screen.getByText('De 3 à 120. Les quantités restent pour 12 biscuits.')).toBeVisible()
    })

    it('elides before a vowel', () => {
      open({ recipeYield: { count: 20, word: 'amuse-bouches' } })

      expect(counter("Nombre d'amuse-bouches")).toHaveValue('20')
      expect(tab('Amuse-bouches')).toBeVisible()
    })

    it('shortens « personnes » however the author wrote it', () => {
      open({ recipeYield: { count: 4, word: 'Personnes' } })

      expect(screen.getByText('pers.')).toBeVisible()
    })
  })

  describe('by a ratio', () => {
    async function onRatio(opening: Opening = {}) {
      const view = open(opening)
      await view.user.click(tab('Ratio'))
      return view
    }

    it('shows the free field at × 1 with no chip chosen', async () => {
      const { onChange } = await onRatio()

      expect(ratioField()).toHaveValue('1')
      expect(pressedChips()).toHaveLength(0)
      expect(screen.queryByRole('textbox', { name: 'Nombre de personnes' })).not.toBeInTheDocument()
      expect(onChange).not.toHaveBeenCalled()
    })

    it('takes a common ratio with one touch', async () => {
      const { user, onChange } = await onRatio()

      await user.click(chip('× 2'))

      expect(onChange).toHaveBeenLastCalledWith({ kind: 'ratio', ratio: 2 })
      expect(ratioField()).toHaveValue('2')
      expect(chip('× 2')).toHaveAttribute('aria-pressed', 'true')
      expect(pressedChips()).toHaveLength(1)
      expect(screen.getByText('× 2 · soit 8 personnes')).toBeVisible()
      expect(button('Revenir à 4')).toBeVisible()
      expect(screen.getByText(WARNING)).toBeVisible()
      expect(screen.getByText('Quantités multipliées par 2.')).toHaveRole('status')
    })

    it.each([
      ['× ½', 0.5],
      ['× 1½', 1.5],
      ['× 3', 3],
    ])('offers %s', async (name, ratio) => {
      const { user, onChange } = await onRatio()

      await user.click(chip(name))

      expect(onChange).toHaveBeenLastCalledWith({ kind: 'ratio', ratio })
    })

    it('takes a free ratio, with no chip chosen', async () => {
      const { user } = await onRatio()

      await user.click(ratioField())
      await user.keyboard('1,25')

      expect(screen.getByText('× 1,25 · soit 5 personnes')).toBeVisible()
      expect(pressedChips()).toHaveLength(0)
    })

    it('accepts the point as well as the comma', async () => {
      const { user } = await onRatio()

      await user.click(ratioField())
      await user.keyboard('1.5')

      expect(ratioField()).toHaveValue('1.5')
      expect(chip('× 1½')).toHaveAttribute('aria-pressed', 'true')
    })

    it('keeps the last amounts when the ratio goes out of bounds, and says so', async () => {
      const { user, onChange } = await onRatio()

      await user.click(ratioField())
      await user.keyboard('25')

      expect(ratioField()).toBeInvalid()
      // `\s`: each « × » holds on to its number with a no-break space.
      expect(ratioField()).toHaveAccessibleDescription(
        /^De ×\s¼ à ×\s10\. Les quantités restent à ×\s2\.$/,
      )
      expect(onChange).toHaveBeenLastCalledWith({ kind: 'ratio', ratio: 2 })
      expect(screen.getByText('× 2 · soit 8 personnes')).toBeVisible()
    })

    it('does not complain while « 0,25 » is being typed', async () => {
      const { user } = await onRatio()

      await user.click(ratioField())
      await user.keyboard('0,2')
      expect(ratioField()).toBeValid()
      await user.keyboard('5')

      expect(screen.getByText('× 0,25 · soit 1 personnes')).toBeVisible()
    })

    it('says so once the field is left on a ratio too small', async () => {
      const { user } = await onRatio()

      await user.click(ratioField())
      await user.keyboard('0,1')
      await user.tab()

      expect(ratioField()).toHaveValue('0,1')
      expect(ratioField()).toBeInvalid()
    })

    it('forgets a refused ratio when a chip is chosen', async () => {
      const { user } = await onRatio()
      await user.click(ratioField())
      await user.keyboard('25')

      await user.click(chip('× 3'))

      expect(ratioField()).toHaveValue('3')
      expect(ratioField()).toBeValid()
    })

    // Otherwise the keyboard stays up, and the next digit is added to the chip's ratio.
    it('leaves the field once a chip is chosen, so that typing there again replaces it', async () => {
      const { user, onChange } = await onRatio()
      await user.click(ratioField())

      await user.click(chip('× 2'))
      expect(ratioField()).not.toHaveFocus()
      await user.click(ratioField())
      await user.keyboard('3')

      expect(ratioField()).toHaveValue('3')
      expect(ratioField()).toBeValid()
      expect(onChange).toHaveBeenLastCalledWith({ kind: 'ratio', ratio: 3 })
    })

    // The message would appear above the finger and push what it is pressing out from under it.
    it.each(['× 3', 'Revenir à 4'])(
      'does not complain about a number too small while « %s » is being pressed',
      async (name) => {
        const { user } = await onRatio({ setting: { kind: 'ratio', ratio: 2 } })
        await user.click(ratioField())
        await user.keyboard('0,1')

        await user.pointer({ keys: '[MouseLeft>]', target: button(name) })

        expect(ratioField()).toBeValid()
        await user.pointer({ keys: '[/MouseLeft]' })
        expect(ratioField()).toBeValid()
        expect(ratioField()).not.toHaveValue('0,1')
      },
    )

    it('says « environ » when the yield does not come out whole, and steps from there', async () => {
      const { user, onChange } = await onRatio()
      await user.click(ratioField())
      await user.keyboard('0,6')
      expect(screen.getByText('× 0,6 · soit environ 2 personnes')).toBeVisible()

      await user.click(tab('Personnes'))

      expect(screen.getByText('environ')).toBeVisible()
      expect(counter()).toHaveValue('2')
      expect(counter()).toHaveAccessibleDescription('environ pers.')
      expect(screen.getByText('Prévue pour 4 · × 0,6')).toBeVisible()

      await user.click(button('Un de plus'))

      expect(onChange).toHaveBeenLastCalledWith({ kind: 'count', count: 3 })
      expect(screen.queryByText('environ')).not.toBeInTheDocument()
    })

    it('shows a chosen yield as its ratio, without changing what was chosen', async () => {
      const { onChange } = await onRatio({ setting: { kind: 'count', count: 6 } })

      expect(ratioField()).toHaveValue('1,5')
      expect(chip('× 1½')).toHaveAttribute('aria-pressed', 'true')
      expect(onChange).not.toHaveBeenCalled()
    })

    it('opens on the tab used last', () => {
      open({ setting: { kind: 'ratio', ratio: 2 }, restored: true })

      expect(tab('Ratio')).toHaveAttribute('aria-pressed', 'true')
      expect(ratioField()).toHaveValue('2')
      expect(screen.getByText(KEPT)).toBeVisible()
    })

    it('has no accessibility violation', async () => {
      const { user, container } = await onRatio()
      await user.click(chip('× 2'))
      await expectNoAccessibilityViolations(container)

      await user.click(ratioField())
      await user.keyboard('25')

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('on a recipe with no yield', () => {
    it('has no tabs: the ratio and its chips directly', () => {
      withoutYield()

      expect(screen.queryByRole('group', { name: 'Adapter par' })).not.toBeInTheDocument()
      expect(ratioField()).toHaveValue('1')
      expect(chip('× 2')).toBeVisible()
    })

    it('multiplies, and offers the way back to × 1', async () => {
      const { user, onChange } = withoutYield()

      await user.click(chip('× 2'))

      expect(screen.getByText('Quantités × 2')).toBeVisible()
      expect(screen.getByText('Quantités multipliées par 2.')).toHaveRole('status')
      expect(screen.getByText(WARNING)).toBeVisible()
      await user.click(button('Revenir à × 1'))
      expect(onChange).toHaveBeenLastCalledWith(ORIGINAL)
      expect(ratioField()).toHaveValue('1')
    })

    it('has no accessibility violation', async () => {
      const { container } = withoutYield()

      await expectNoAccessibilityViolations(container)
    })
  })
})
