import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { readCookingStep, saveCookingStep } from '../../app/cookingProgress'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { readAgain } from '../../test/readAgain'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { CookingScreen } from './CookingScreen'

const url = `${API_BASE_URL}/recipes/42`

const PHOTO = (id: string) => ({ mediaId: id, altText: null })

function recipe(extra: object = {}) {
  return {
    id: '42',
    title: 'Tarte fine aux pommes',
    recommendations: '<p>Prépare la pâte la veille.</p>',
    coverPictures: [{ mediaId: 'm-cover', altText: 'La tarte entière' }],
    ingredientGroups: [
      {
        title: 'Pour la pâte',
        ingredients: [
          { ingredient: { id: 'a', name: 'farine' }, quantity: 250, unit: { abbreviation: 'g' } },
          {
            ingredient: { id: 'b', name: 'beurre froid' },
            quantity: 125,
            unit: { abbreviation: 'g' },
            note: 'coupé en dés',
          },
          { ingredient: { id: 'c', name: 'œuf' }, quantity: 1 },
        ],
      },
      {
        title: 'Pour la garniture',
        ingredients: [
          { ingredient: { id: 'd', name: 'pommes' }, quantity: 4 },
          {
            ingredient: { id: 'e', name: 'sucre' },
            quantity: 2,
            unit: { abbreviation: 'c. à soupe' },
          },
          { ingredient: { id: 'f', name: 'Sel' } },
        ],
      },
    ],
    steps: [
      { instruction: '<p>Préchauffe le four à 200 °C.</p>' },
      { instruction: '<p>Ajoute l’œuf.</p>', pictures: [PHOTO('m-1')] },
      {
        instruction: '<p>Épluche les pommes.</p>',
        pictures: [PHOTO('m-2'), PHOTO('m-3'), PHOTO('m-4')],
      },
    ],
    ...extra,
  }
}

function stepsOf(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    instruction: `<p>Instruction numéro ${index + 1}.</p>`,
  }))
}

function renderCooking(body: object = recipe(), path = '/recettes/42/pas-a-pas') {
  server.use(http.get(url, () => HttpResponse.json(body)))
  return renderRoutes(
    [
      { path: '/recettes/:id/pas-a-pas', element: <CookingScreen /> },
      { path: '/recettes/:id', element: <p>Page de la recette</p> },
      { path: '/', element: <p>Page de recherche</p> },
    ],
    path,
  )
}

const next = () => screen.getByRole('button', { name: /^(Suivant|Terminer)/ })
const previous = () => screen.getByRole('button', { name: 'Précédent' })
const instruction = (text: string) => screen.getByText(text)
/** Where the bar says the cook is. */
const position = () => screen.getByRole('progressbar').getAttribute('aria-label')
const list = () => screen.getByRole('region', { name: 'Les étapes' })
/** The card in focus: the one the list marks as the current step. */
function inFocus(): HTMLElement {
  const current = list().querySelectorAll<HTMLElement>('[aria-current="step"]')
  const [card] = current
  if (current.length !== 1 || card === undefined) throw new Error('One step is in focus, always')
  return card
}
const focused = (number: number) =>
  expect(within(inFocus()).getByRole('heading', { name: `Étape ${number}` })).toBeInTheDocument()

const CARD = 300
const GAP = 6
const LIST = 400

/** jsdom has no layout: gives the list and its cards the boxes they would have with `number` in the middle. */
function layOut(number: number, height: number = CARD) {
  const region = list()
  region.getBoundingClientRect = () => new DOMRect(0, 0, 390, LIST)
  region.querySelectorAll<HTMLElement>('[data-step]').forEach((card, index) => {
    const top = (LIST - height) / 2 + (index - (number - 1)) * (height + GAP)
    card.getBoundingClientRect = () => new DOMRect(0, top, 390, height)
  })
}

/** The list moves with `number` in the middle, nobody's finger on it. */
function moveList(number: number) {
  layOut(number)
  fireEvent.scroll(list())
}

/** The finger brings `number` to the middle of the list. */
function scrollToStep(number: number) {
  fireEvent.touchStart(list())
  moveList(number)
}

/**
 * jsdom measures nothing: stands in for the browser's observer of sizes. The returned function tells it that
 * something it watches was resized.
 */
function installResizeObserver(): () => void {
  const callbacks: (() => void)[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        callbacks.push(callback)
      }
      observe = () => undefined
      unobserve = () => undefined
      disconnect = () => undefined
    },
  )
  return () => {
    act(() => {
      callbacks.forEach((callback) => {
        callback()
      })
    })
  }
}

describe('CookingScreen', () => {
  beforeEach(() => {
    installMatchMedia(390)
    // Told once: the tests that look at the hint start from a device that never saw it.
    window.localStorage.setItem('recettes.cooking-scroll-hint', '1')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    removeMatchMedia()
    window.localStorage.clear()
    Reflect.deleteProperty(navigator, 'wakeLock')
  })

  describe('the quantities adapted on the recipe page', () => {
    const forFour = () => recipe({ recipeYield: { quantity: 4, label: 'personnes' } })
    const keep = (setting: string) => {
      window.localStorage.setItem('recettes.quantities.42', setting)
    }
    const read = (element: Element) => element.textContent.replace(/\s+/g, ' ').trim()

    async function openList(body: object) {
      const user = userEvent.setup()
      renderCooking(body)
      await user.click(await screen.findByRole('button', { name: 'Ingrédients' }))
      return within(await screen.findByRole('dialog', { name: 'Ingrédients' }))
    }

    it('follows the same setting in the sheet, and says for how many', async () => {
      keep('{"kind":"count","count":6}')

      const sheet = await openList(forFour())

      expect(sheet.getByText('Pour 6 personnes · 0 sur 6 prêts')).toBeVisible()
      expect(
        sheet.getByText(
          'Quantités pour 6 personnes (× 1,5). Les consignes, elles, sont celles de la recette pour 4.',
        ),
      ).toBeVisible()
      const flour = sheet.getByRole('checkbox', { name: /farine/ })
      expect(read(flour.closest('label') ?? flour)).toBe('375 g de farine')
    })

    it('says for how many the recipe is when nothing is adapted, with no note', async () => {
      const sheet = await openList(forFour())

      expect(sheet.getByText('Pour 4 personnes · 0 sur 6 prêts')).toBeVisible()
      expect(sheet.queryByText(/Les consignes/)).not.toBeInTheDocument()
    })

    it('speaks of the ratio for a recipe with no yield', async () => {
      keep('{"kind":"ratio","ratio":2}')

      const sheet = await openList(recipe())

      expect(sheet.getByText('× 2 · 0 sur 6 prêts')).toBeVisible()
      expect(
        sheet.getByText('Quantités × 2. Les consignes, elles, sont celles de la recette.'),
      ).toBeVisible()
      const flour = sheet.getByRole('checkbox', { name: /farine/ })
      expect(read(flour.closest('label') ?? flour)).toBe('500 g de farine')
    })

    it('follows it in the panel of a tablet too', async () => {
      installMatchMedia(768)
      keep('{"kind":"count","count":6}')
      const user = userEvent.setup()
      renderCooking(forFour())

      await user.click(await screen.findByRole('button', { name: /^Ingrédients/ }))

      const panel = within(screen.getByRole('complementary', { name: 'Ingrédients' }))
      expect(panel.getByText('Pour 6 personnes · 0 sur 6 prêts')).toBeVisible()
      expect(panel.getByText(/Les consignes, elles/)).toBeVisible()
      const flour = panel.getByRole('checkbox', { name: /farine/ })
      expect(read(flour.closest('label') ?? flour)).toBe('375 g de farine')
    })

    it('lists a line whose unit is null, as the back end sends a bare count', async () => {
      const sheet = await openList(
        recipe({
          ingredientGroups: [
            { ingredients: [{ ingredient: { id: 'o', name: 'œufs' }, quantity: 3, unit: null }] },
          ],
        }),
      )

      const eggs = sheet.getByRole('checkbox', { name: /œufs/ })
      expect(read(eggs.closest('label') ?? eggs)).toBe('3 œufs')
    })

    it('shows the recipe as written when the kept yield no longer applies', async () => {
      keep('{"kind":"count","count":6}')

      const sheet = await openList(recipe())

      expect(sheet.getByText('0 sur 6 prêts')).toBeVisible()
      const flour = sheet.getByRole('checkbox', { name: /farine/ })
      expect(read(flour.closest('label') ?? flour)).toBe('250 g de farine')
    })
  })

  describe('before the first step', () => {
    it('shows a wait', async () => {
      server.use(
        http.get(url, async () => {
          await delay(300)
          return HttpResponse.json(recipe())
        }),
      )
      renderRoutes(
        [{ path: '/recettes/:id/pas-a-pas', element: <CookingScreen /> }],
        '/recettes/42/pas-a-pas',
      )

      expect(screen.getByRole('status')).toBeInTheDocument()
      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
    })

    it('says when the recipe does not exist, and leads to the recipes', async () => {
      server.use(http.get(url, () => problemResponse(404)))
      renderRoutes(
        [
          { path: '/recettes/:id/pas-a-pas', element: <CookingScreen /> },
          { path: '/', element: <p>Page de recherche</p> },
        ],
        '/recettes/42/pas-a-pas',
      )

      expect(
        await screen.findByRole('heading', {
          level: 1,
          name: "Cette recette n'existe pas ou a été supprimée",
        }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: 'Retour aux recettes' })).toHaveAttribute('href', '/')
    })

    it('keeps the recipe on the screen when it cannot be read again', async () => {
      const { client } = renderCooking()
      const title = await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })
      server.use(http.get(url, () => HttpResponse.error()))

      await readAgain(client)

      expect(title).toBeVisible()
    })

    it('says the recipe is gone when reading it again answers so', async () => {
      const { client } = renderCooking()
      await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' })
      server.use(http.get(url, () => problemResponse(404)))

      await readAgain(client)

      expect(
        screen.getByRole('heading', {
          level: 1,
          name: "Cette recette n'existe pas ou a été supprimée",
        }),
      ).toBeVisible()
    })

    it('says when the recipe cannot be loaded, and loads it again', async () => {
      server.use(http.get(url, () => problemResponse(500)))
      const user = userEvent.setup()
      renderRoutes(
        [{ path: '/recettes/:id/pas-a-pas', element: <CookingScreen /> }],
        '/recettes/42/pas-a-pas',
      )
      expect(await screen.findByRole('alert')).toBeVisible()

      server.use(http.get(url, () => HttpResponse.json(recipe())))
      await user.click(screen.getByRole('button', { name: 'Réessayer' }))

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
    })

    it('is never opened for a recipe without a step: it says why and leads back to the recipe', async () => {
      renderCooking(recipe({ steps: [{ instruction: '<p></p>' }] }))

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Pas encore d’étapes' }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: 'Revenir à la recette' })).toHaveAttribute(
        'href',
        '/recettes/42',
      )
      expect(screen.queryByRole('button', { name: 'Suivant' })).not.toBeInTheDocument()
    })
  })

  describe('the list of the steps', () => {
    it('shows every step, with the title, where the cook is and the buttons', async () => {
      renderCooking()

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Tarte fine aux pommes' }),
      ).toBeVisible()
      expect(position()).toBe('Étape 1 sur 3')
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
      expect(instruction('Préchauffe le four à 200 °C.')).toBeVisible()
      expect(instruction('Ajoute l’œuf.')).toBeVisible()
      expect(instruction('Épluche les pommes.')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Quitter' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Ingrédients' })).toBeVisible()
    })

    it('is an ordered list with the first step in focus, each threaded to the next and the last to nothing', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      const cards = within(list()).getAllByRole('listitem')

      expect(cards[0]?.closest('ol')).not.toBeNull()
      expect(cards).toHaveLength(3)
      focused(1)
      expect(cards.map((card) => card.querySelector('[data-thread]') !== null)).toEqual([
        true,
        true,
        false,
      ])
    })

    it.each([390, 768, 1280])('keeps the same cards at %s px, in focus or not', async (width) => {
      installMatchMedia(width)
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      expect(within(list()).getAllByRole('listitem')).toHaveLength(3)
      expect(position()).toBe('Étape 1 sur 3')
    })

    it('goes forward and back with the buttons, the first having no way back', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      expect(previous()).toBeDisabled()

      await user.click(next())
      focused(2)
      expect(position()).toBe('Étape 2 sur 3')
      expect(previous()).toBeEnabled()

      await user.click(previous())
      focused(1)
    })

    it('says « Terminer » only when the last step is in the middle', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(next())
      expect(screen.queryByRole('button', { name: 'Terminer' })).not.toBeInTheDocument()
      await user.click(next())

      expect(screen.getByRole('button', { name: 'Terminer' })).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Suivant' })).not.toBeInTheDocument()
    })

    it('has no progress and no way back for a recipe with a single step: only « Terminer »', async () => {
      renderCooking(recipe({ steps: stepsOf(1) }))

      await screen.findByText('Instruction numéro 1.')

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Précédent' })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Terminer' })).toBeVisible()
      focused(1)
    })

    it('has a segment for each step up to twelve, the current one marked', async () => {
      renderCooking(recipe({ steps: stepsOf(12) }))
      await screen.findByText('Instruction numéro 1.')

      const bar = screen.getByRole('progressbar', { name: 'Étape 1 sur 12' })

      expect(bar.children).toHaveLength(12)
      expect(bar.querySelector('[aria-current="step"]')).toBe(bar.children[0])
    })

    it('has a thin continuous bar from thirteen steps on', async () => {
      const user = userEvent.setup()
      renderCooking(recipe({ steps: stepsOf(24) }))
      await screen.findByText('Instruction numéro 1.')
      for (let count = 0; count < 16; count += 1) await user.click(next())

      const bar = screen.getByRole('progressbar', { name: 'Étape 17 sur 24' })

      expect(bar).toHaveAttribute('aria-valuenow', '70.83333333333334')
      expect(bar.children).toHaveLength(1)
    })

    it('shows the photo of a step as one large frame, and opens it in the viewer', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(screen.getByRole('button', { name: 'Agrandir la photo de l’étape 2' }))

      expect(await screen.findByRole('dialog', { name: 'Photo 1 sur 1' })).toBeVisible()
    })

    it('shows several photos as a row and opens the one that is touched', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(
        screen.getByRole('button', { name: 'Agrandir la photo 2 sur 3 de l’étape 3' }),
      )

      expect(await screen.findByRole('dialog', { name: 'Photo 2 sur 3' })).toBeVisible()
      expect(screen.getByText('2 / 3')).toBeVisible()
    })

    it('has no accessibility violation', async () => {
      const { container } = renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await expectNoAccessibilityViolations(container)
    })
  })

  describe('following the thread', () => {
    it('gives the focus to the step the finger brings to the middle', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      scrollToStep(3)

      focused(3)
      expect(position()).toBe('Étape 3 sur 3')
      expect(screen.getByRole('button', { name: 'Terminer' })).toBeVisible()
      expect(readCookingStep('42')).toBe(3)

      scrollToStep(2)

      focused(2)
      expect(position()).toBe('Étape 2 sur 3')
    })

    it('says the step once the list has stopped, not while it moves', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      scrollToStep(2)
      scrollToStep(3)

      expect(screen.getByRole('status')).toHaveTextContent('Étape 1 sur 3')
      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent('Étape 3 sur 3')
      })
    })

    it('says the step reached by a button once the list has had time to get there', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(next())

      expect(screen.getByRole('status')).toHaveTextContent('Étape 1 sur 3')
      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent('Étape 2 sur 3')
      })
    })

    it('goes to a step that is touched', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(screen.getByRole('button', { name: 'Aller à l’étape 3' }))

      focused(3)
      expect(position()).toBe('Étape 3 sur 3')
    })

    it('keeps the step that is asked for while the list is on its way to it', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(next())
      // The first frames of the way there still have the first step in the middle.
      moveList(1)

      focused(2)
    })

    it('lets the finger take over a list on its way', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(next())

      fireEvent.pointerDown(list())
      scrollToStep(3)

      focused(3)
    })

    it('brings the step chosen to the middle, gently', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      scroll.mockClear()

      await user.click(next())

      expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'center', behavior: 'smooth' })
      expect(scroll.mock.contexts[0]).toBe(inFocus())
    })

    it('starts a step taller than the list at its top', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      const [, second] = within(list()).getAllByRole('listitem')
      Object.defineProperty(list(), 'clientHeight', { configurable: true, value: LIST })
      Object.defineProperty(second, 'offsetHeight', { configurable: true, value: 900 })
      scroll.mockClear()

      await user.click(next())

      expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'start', behavior: 'smooth' })
    })

    it('does not move on its own when the finger is what chose the step', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      scroll.mockClear()

      scrollToStep(2)

      expect(scroll).not.toHaveBeenCalled()
    })

    it('jumps rather than glides for whoever asked for less motion', async () => {
      installMatchMedia(390, true, true)
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      scroll.mockClear()

      await user.click(next())

      expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'center', behavior: 'instant' })
    })

    it('follows the four arrow keys', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.keyboard('{ArrowRight}')
      focused(2)
      await user.keyboard('{ArrowDown}')
      focused(3)
      await user.keyboard('{ArrowUp}')
      focused(2)
      await user.keyboard('{ArrowLeft}')
      focused(1)
    })

    it('does not go before the first step', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.keyboard('{ArrowLeft}')
      await user.keyboard('{ArrowUp}')

      expect(position()).toBe('Étape 1 sur 3')
    })

    it('stays on the last step with « ↓ », which only moves down the list', async () => {
      const user = userEvent.setup()
      saveCookingStep('42', 3)
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.keyboard('{ArrowDown}')

      expect(position()).toBe('Étape 3 sur 3')
      expect(screen.queryByRole('heading', { name: /Bon appétit/ })).not.toBeInTheDocument()
    })

    it('takes the keyboard along to the step reached, rather than leaving it on the one left', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      screen.getByRole('button', { name: 'Aller à l’étape 1' }).focus()

      await user.keyboard('{ArrowDown}{ArrowDown}')

      expect(screen.getByRole('button', { name: 'Aller à l’étape 3' })).toHaveFocus()
    })

    it('leaves the keyboard on « Suivant », to be pressed again', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(next())

      expect(next()).toHaveFocus()
    })

    it('puts the step back in place when the column changes width, as a screen turned does', async () => {
      const resized = installResizeObserver()
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      saveCookingStep('42', 2)
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      const [first] = within(list()).getAllByRole('listitem')
      scroll.mockClear()

      Object.defineProperty(first, 'offsetWidth', { configurable: true, value: 600 })
      resized()

      expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'center', behavior: 'instant' })
      expect(scroll.mock.contexts[0]).toBe(inFocus())
    })

    it('stays where the cook scrolled to when the width does not change', async () => {
      const resized = installResizeObserver()
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      scroll.mockClear()

      resized()

      expect(scroll).not.toHaveBeenCalled()
    })

    it('ignores a sideways swipe: the list only goes up and down', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      fireEvent.pointerDown(list(), { clientX: 300, clientY: 400, pointerType: 'touch' })
      fireEvent.pointerUp(list(), { clientX: 100, clientY: 410, pointerType: 'touch' })

      expect(position()).toBe('Étape 1 sur 3')
    })
  })

  describe('where the cook is', () => {
    it('is remembered from the second step, for « Reprendre à l’étape 2 »', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      expect(readCookingStep('42')).toBeUndefined()

      await user.click(next())

      expect(readCookingStep('42')).toBe(2)
    })

    it('is taken up again where it was left, in the middle at once', async () => {
      const scroll = vi.spyOn(Element.prototype, 'scrollIntoView')
      saveCookingStep('42', 2)
      renderCooking()

      await screen.findByRole('progressbar', { name: 'Étape 2 sur 3' })

      focused(2)
      expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'center', behavior: 'instant' })
      expect(scroll.mock.contexts[0]).toBe(inFocus())
    })

    it('never goes past the last step, even if the recipe has lost some since', async () => {
      saveCookingStep('42', 9)
      renderCooking()

      expect(await screen.findByRole('progressbar', { name: 'Étape 3 sur 3' })).toBeVisible()
    })

    it('is forgotten when the cook comes back to the first step', async () => {
      const user = userEvent.setup()
      saveCookingStep('42', 2)
      renderCooking()
      await screen.findByRole('progressbar', { name: 'Étape 2 sur 3' })

      await user.click(previous())

      expect(readCookingStep('42')).toBeUndefined()
    })
  })

  describe('the ingredients on a phone', () => {
    async function openSheet(user: ReturnType<typeof userEvent.setup>) {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(screen.getByRole('button', { name: 'Ingrédients' }))
      return screen.findByRole('dialog', { name: 'Ingrédients' })
    }

    it('opens in a sheet, in their groups, nothing ticked', async () => {
      const sheet = within(await openSheet(userEvent.setup()))

      expect(sheet.getByText('0 sur 6 prêts')).toBeVisible()
      expect(sheet.getByRole('heading', { level: 3, name: 'Pour la pâte' })).toBeVisible()
      expect(sheet.getByRole('heading', { level: 3, name: 'Pour la garniture' })).toBeVisible()
      expect(sheet.getAllByRole('checkbox')).toHaveLength(6)
      expect(sheet.getByRole('checkbox', { name: /farine/ })).not.toBeChecked()
    })

    it('counts what is ready, in the sheet and on the button under it, and keeps it', async () => {
      const user = userEvent.setup()
      const sheet = within(await openSheet(user))

      await user.click(sheet.getByRole('checkbox', { name: /farine/ }))
      await user.click(sheet.getByRole('checkbox', { name: /Sel/ }))

      expect(sheet.getByText('2 sur 6 prêts')).toBeVisible()
      // The sheet has a cross at its top and the action of its foot, both named « Fermer »: the foot's is the last.
      const closeAction = sheet.getAllByRole('button', { name: 'Fermer' }).at(-1)
      if (closeAction === undefined) throw new Error('The sheet has no way to close')
      await user.click(closeAction)
      expect(
        await screen.findByRole('button', { name: /Ingrédients.*2 sur 6 prêts/ }),
      ).toBeVisible()

      await user.click(next())
      await user.click(screen.getByRole('button', { name: /Ingrédients/ }))
      const again = within(await screen.findByRole('dialog', { name: 'Ingrédients' }))
      expect(again.getByRole('checkbox', { name: /farine/ })).toBeChecked()
      expect(again.getByRole('checkbox', { name: /beurre froid/ })).not.toBeChecked()
    })

    it('unticks a line that is touched again', async () => {
      const user = userEvent.setup()
      const sheet = within(await openSheet(user))
      const line = sheet.getByRole('checkbox', { name: /œuf/ })

      await user.click(line)
      await user.click(line)

      expect(line).not.toBeChecked()
      expect(sheet.getByText('0 sur 6 prêts')).toBeVisible()
    })

    it('closes with Escape, the step being still there', async () => {
      const user = userEvent.setup()
      await openSheet(user)

      await user.keyboard('{Escape}')

      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: 'Ingrédients' })).not.toBeInTheDocument()
      })
      focused(1)
    })

    it('leaves the arrow keys to the sheet while it is open', async () => {
      const user = userEvent.setup()
      await openSheet(user)

      await user.keyboard('{ArrowRight}{ArrowDown}')

      expect(
        screen.getByRole('progressbar', { name: 'Étape 1 sur 3', hidden: true }),
      ).toBeInTheDocument()
    })

    it('has no accessibility violation once open', async () => {
      await openSheet(userEvent.setup())

      await expectNoAccessibilityViolations(document.body)
    })
  })

  describe('the ingredients on a tablet and a desktop', () => {
    beforeEach(() => {
      installMatchMedia(1280)
    })

    it('are a panel at the side, opened from the top, with the step still there', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      expect(screen.queryByRole('complementary', { name: 'Ingrédients' })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Ingrédients' }))

      const panel = within(screen.getByRole('complementary', { name: 'Ingrédients' }))
      expect(panel.getByText('0 sur 6 prêts')).toBeVisible()
      expect(instruction('Préchauffe le four à 200 °C.')).toBeVisible()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('count what is ready beside the button, and the panel closes with its cross', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(screen.getByRole('button', { name: 'Ingrédients' }))

      await user.click(
        within(screen.getByRole('complementary')).getByRole('checkbox', { name: /pommes/ }),
      )
      expect(screen.getByRole('button', { name: /Ingrédients.*1 sur 6/ })).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Fermer le panneau' }))

      expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    })

    it('keep the arrow keys for the steps even with the panel open', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(screen.getByRole('button', { name: 'Ingrédients' }))

      await user.keyboard('{ArrowRight}')

      focused(2)
    })

    it('leave « ↑ » and « ↓ » to the list of the panel while the focus is in it', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(screen.getByRole('button', { name: 'Ingrédients' }))
      const panel = within(screen.getByRole('complementary', { name: 'Ingrédients' }))
      panel.getByRole('checkbox', { name: /farine/ }).focus()

      await user.keyboard('{ArrowDown}')

      focused(1)
    })

    it('say what the keys do from a desktop', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      expect(screen.getByText('Échap')).toBeInTheDocument()
    })

    it('put the progress in the column of the step, and the ingredients in the header', async () => {
      installMatchMedia(768)
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      expect(screen.getByRole('progressbar', { name: 'Étape 1 sur 3' })).toBeVisible()
      expect(screen.queryByText('Échap')).not.toBeInTheDocument()
    })
  })

  describe('leaving', () => {
    it('asks first, and the first answer is to stay', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(screen.getByRole('button', { name: 'Quitter' }))

      const question = screen.getByRole('alertdialog', { name: 'Quitter le pas à pas ?' })
      expect(question).toHaveTextContent('Tu pourras reprendre là où tu t’es arrêté.')
      expect(within(question).getByRole('button', { name: 'Rester' })).toHaveFocus()
      await user.click(within(question).getByRole('button', { name: 'Rester' }))
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })

    it('goes back to the recipe when that is chosen, keeping the step', async () => {
      const user = userEvent.setup()
      const { router } = renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(next())

      await user.click(screen.getByRole('button', { name: 'Quitter' }))
      await user.click(
        within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Quitter' }),
      )

      expect(await screen.findByText('Page de la recette')).toBeVisible()
      expect(router.state.location.pathname).toBe('/recettes/42')
      expect(readCookingStep('42')).toBe(2)
    })

    it('asks with Escape too, and does not move on with the arrows meanwhile', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.keyboard('{Escape}')
      expect(screen.getByRole('alertdialog', { name: 'Quitter le pas à pas ?' })).toBeVisible()
      await user.keyboard('{ArrowRight}{ArrowDown}')

      expect(
        screen.getByRole('progressbar', { name: 'Étape 1 sur 3', hidden: true }),
      ).toBeInTheDocument()
    })
  })

  describe('the end', () => {
    async function cookToTheEnd(body: object = recipe()) {
      const user = userEvent.setup()
      renderCooking(body)
      await screen.findByText('Préchauffe le four à 200 °C.')
      await user.click(next())
      await user.click(next())
      await user.click(next())
      return user
    }

    it('says « Bon appétit ! » with what was cooked, and puts the focus on it', async () => {
      await cookToTheEnd()

      const title = await screen.findByRole('heading', { level: 1, name: /Bon appétit/ })
      expect(title).toHaveFocus()
      expect(
        screen.getByText('Tu as fini les 3 étapes de « Tarte fine aux pommes ».'),
      ).toBeVisible()
      expect(screen.getByRole('img', { name: 'La tarte entière' })).toBeVisible()
    })

    it('leaves the arrow keys to the page, which they scroll', async () => {
      await cookToTheEnd()
      const title = await screen.findByRole('heading', { level: 1, name: /Bon appétit/ })

      // `fireEvent` answers false when the key's own action was prevented.
      expect(fireEvent.keyDown(title, { key: 'ArrowDown' })).toBe(true)
      expect(fireEvent.keyDown(title, { key: 'ArrowUp' })).toBe(true)
    })

    it('shows the cook’s tip when the recipe has one', async () => {
      await cookToTheEnd()

      const tip = await screen.findByRole('complementary', { name: 'Le petit conseil' })

      expect(tip).toHaveTextContent('Prépare la pâte la veille.')
    })

    it('has no frame at all for a recipe without a tip', async () => {
      await cookToTheEnd(recipe({ recommendations: null }))

      await screen.findByRole('heading', { name: /Bon appétit/ })

      expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    })

    /** Mijotine is decoration: she is found by the cream outline only a sticker has. */
    const sticker = () => document.querySelector('main svg filter')

    it('has Mijotine at table beside the title, and no longer a stamp', async () => {
      await cookToTheEnd()

      await screen.findByRole('heading', { name: /Bon appétit/ })

      expect(sticker()).toBeInTheDocument()
      // The stamp wrote « bon appétit ! » in lower case; the title has its capital.
      expect(document.querySelector('main')).not.toHaveTextContent(/bon\s?appétit/)
    })

    it('keeps the title, and the focus on it, as the screen is turned across the layouts', async () => {
      const screenWidth = installMatchMedia(390)
      await cookToTheEnd()
      const title = await screen.findByRole('heading', { level: 1, name: /Bon appétit/ })
      const photo = screen.getByRole('img', { name: 'La tarte entière' })
      expect(title).toHaveFocus()

      for (const width of [768, 1280, 390]) {
        act(() => {
          screenWidth.resizeTo(width)
        })
        expect(screen.getByRole('heading', { level: 1 })).toBe(title)
        expect(screen.getByRole('img', { name: 'La tarte entière' })).toBe(photo)
        expect(title).toHaveFocus()
      }
    })

    it('has Mijotine, and no photo, for a recipe without a cover', async () => {
      await cookToTheEnd(recipe({ coverPictures: [] }))

      await screen.findByRole('heading', { name: /Bon appétit/ })

      expect(screen.queryByRole('img')).not.toBeInTheDocument()
      expect(sticker()).toBeInTheDocument()
    })

    it.each([
      [390, 2],
      [768, 2],
      [1280, 1],
    ])(
      'writes the title on %s px on %i line(s), with one pair of ways out',
      async (width, lines) => {
        installMatchMedia(width)
        await cookToTheEnd()

        const title = await screen.findByRole('heading', { level: 1, name: /^Bon appétit\s!$/ })

        expect(title.querySelectorAll('br')).toHaveLength(lines - 1)
        expect(screen.getAllByRole('link', { name: 'Revenir à la recette' })).toHaveLength(1)
        expect(screen.getAllByRole('link', { name: 'Retour aux recettes' })).toHaveLength(1)
      },
    )

    it('leads back to the recipe, or to the recipes, and forgets the step', async () => {
      await cookToTheEnd()

      expect(await screen.findByRole('link', { name: 'Revenir à la recette' })).toHaveAttribute(
        'href',
        '/recettes/42',
      )
      expect(screen.getByRole('link', { name: 'Retour aux recettes' })).toHaveAttribute('href', '/')
      expect(readCookingStep('42')).toBeUndefined()
    })

    it('says it in the singular for a single step', async () => {
      const user = userEvent.setup()
      renderCooking(recipe({ steps: stepsOf(1) }))
      await screen.findByText('Instruction numéro 1.')

      await user.click(next())

      expect(
        await screen.findByText('Tu as fini l’unique étape de « Tarte fine aux pommes ».'),
      ).toBeVisible()
    })

    it('has no accessibility violation', async () => {
      await cookToTheEnd()
      await screen.findByRole('heading', { name: /Bon appétit/ })

      await expectNoAccessibilityViolations(document.body)
    })
  })

  describe('the scroll hint', () => {
    const hint = () => screen.queryByText('Fais défiler pour voir la suite')

    beforeEach(() => {
      window.localStorage.removeItem('recettes.cooking-scroll-hint')
    })

    it.each([390, 768, 1280])('is told the first time at %s px', async (width) => {
      installMatchMedia(width)
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      expect(hint()).toBeVisible()
    })

    it.each([
      ['the wheel', () => fireEvent.wheel(list(), { deltaY: 100 })],
      ['a finger that drags', () => fireEvent.touchMove(list())],
      [
        'a step that is reached',
        () => {
          scrollToStep(2)
          return true
        },
      ],
    ])('goes away at the first scroll, by %s, for good', async (_by, move) => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      move()

      expect(hint()).not.toBeInTheDocument()
      expect(window.localStorage.getItem('recettes.cooking-scroll-hint')).not.toBeNull()
    })

    it('goes away at the first change of step', async () => {
      const user = userEvent.setup()
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      await user.click(next())

      expect(hint()).not.toBeInTheDocument()
    })

    it('stays when the list only settles on opening', async () => {
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      moveList(1)

      expect(hint()).toBeVisible()
    })

    it('is not told when nothing comes after: a single step, or the last one taken up again', async () => {
      renderCooking(recipe({ steps: stepsOf(1) }))
      await screen.findByText('Instruction numéro 1.')
      expect(hint()).not.toBeInTheDocument()
    })

    it('is not told when the last step is taken up again', async () => {
      saveCookingStep('42', 3)
      renderCooking()
      await screen.findByRole('progressbar', { name: 'Étape 3 sur 3' })

      expect(hint()).not.toBeInTheDocument()
    })

    it('is not told again on a device that has seen it', async () => {
      window.localStorage.setItem('recettes.cooking-scroll-hint', '1')
      renderCooking()
      await screen.findByText('Préchauffe le four à 200 °C.')

      expect(hint()).not.toBeInTheDocument()
    })
  })

  describe('the screen', () => {
    it('is kept on while cooking, and let go at the end', async () => {
      const release = vi.fn(() => Promise.resolve())
      const request = vi.fn(() => Promise.resolve({ release }))
      Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } })
      const user = userEvent.setup()
      renderCooking(recipe({ steps: stepsOf(1) }))
      await screen.findByText('Instruction numéro 1.')
      await waitFor(() => {
        expect(request).toHaveBeenCalledWith('screen')
      })

      await user.click(next())

      await waitFor(() => {
        expect(release).toHaveBeenCalled()
      })
    })

    it('starts again from its own step when the address is another recipe’s', async () => {
      saveCookingStep('42', 3)
      const { router } = renderCooking()
      await screen.findByRole('progressbar', { name: 'Étape 3 sur 3' })
      server.use(
        http.get(`${API_BASE_URL}/recipes/43`, () =>
          HttpResponse.json(recipe({ id: '43', title: 'Gratin', steps: stepsOf(4) })),
        ),
      )

      await act(() => router.navigate('/recettes/43/pas-a-pas'))

      expect(await screen.findByRole('progressbar', { name: 'Étape 1 sur 4' })).toBeVisible()
      expect(screen.getByRole('heading', { level: 1, name: 'Gratin' })).toBeVisible()
    })
  })
})
