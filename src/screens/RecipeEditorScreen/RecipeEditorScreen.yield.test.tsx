import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { problemResponse } from '../../test/problem'
import { server } from '../../test/server'
import { draftKey, loadDraft } from './editorDraft'
import {
  API,
  fillMinimalRecipe,
  findForm,
  MEMBER,
  renderEditor,
  signInAsMember,
  storedRecipe,
  useEditorBackend,
} from './editor.testkit'

const HINT =
  'Les quantités ci-dessous sont pour ce nombre. Sans lui, la fiche ne propose qu’un ratio.'
const REFUSAL = 'Un nombre de 1 à 999, ou laisse vide.'

const save = () => screen.getByRole('button', { name: /^Enregistrer|Enregistrement…/ })
const field = () => screen.getByRole('group', { name: 'La recette donne combien ? facultatif' })
const number = () => within(field()).getByRole('textbox', { name: 'Nombre' })
const word = () => within(field()).getByRole('textbox', { name: 'De quoi' })
const choice = (name: string) =>
  within(within(field()).getByRole('group', { name: 'Choix rapides' })).getByRole('button', {
    name,
  })

const yieldSent = (sent: unknown) =>
  typeof sent === 'object' && sent !== null && 'recipeYield' in sent ? sent.recipeYield : 'absent'

async function open(path = '/recettes/nouvelle') {
  const user = userEvent.setup()
  const view = renderEditor(path)
  await findForm()
  return { ...view, user }
}

const making = (recipeYield: object) => ({ recipe: storedRecipe({ recipeYield }) })

describe('RecipeEditorScreen: what the recipe makes', () => {
  beforeEach(() => {
    installMatchMedia(390)
    signInAsMember()
  })

  afterEach(() => {
    removeMatchMedia()
    window.localStorage.clear()
  })

  it('asks at the head of the ingredients for a number and a word, both optional', async () => {
    useEditorBackend()
    await open()

    const section = screen.getByRole('region', { name: /Ingrédients/ })
    expect(section).toContainElement(field())
    expect(number()).toHaveValue('')
    expect(number()).toHaveAttribute('inputmode', 'numeric')
    expect(number()).toHaveAttribute('placeholder', '4')
    expect(word()).toHaveAttribute('placeholder', 'personnes')
    expect(number()).toHaveAccessibleDescription(HINT)
    const group = within(section).getByRole('group', { name: 'Groupe sans titre' })
    expect(field().compareDocumentPosition(group)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('fills the word with one touch of a quick choice', async () => {
    useEditorBackend()
    const { user } = await open()

    await user.click(choice('parts'))
    expect(word()).toHaveValue('parts')
    expect(choice('parts')).toHaveAttribute('aria-pressed', 'true')
    expect(choice('personnes')).toHaveAttribute('aria-pressed', 'false')

    await user.click(choice('personnes'))
    expect(word()).toHaveValue('personnes')
  })

  it('sends the number and the word of a new recipe', async () => {
    const backend = useEditorBackend()
    const { user } = await open()
    await fillMinimalRecipe(user)
    await user.type(number(), '12')
    await user.type(word(), 'biscuits')

    await user.click(save())

    await waitFor(() => {
      expect(backend.sent).toHaveLength(1)
    })
    expect(yieldSent(backend.sent[0])).toEqual({ quantity: 12, label: 'biscuits' })
  })

  it('sends an empty yield when no number is written, a word alone included', async () => {
    const backend = useEditorBackend()
    const { user } = await open()
    await fillMinimalRecipe(user)
    await user.click(choice('parts'))

    await user.click(save())

    await waitFor(() => {
      expect(backend.sent).toHaveLength(1)
    })
    expect(yieldSent(backend.sent[0])).toEqual({})
  })

  it('shows what a recipe makes, and sends it back whole', async () => {
    const backend = useEditorBackend(making({ quantity: 12, label: 'biscuits' }))
    const { user } = await open('/recettes/r-1/modifier')
    expect(number()).toHaveValue('12')
    expect(word()).toHaveValue('biscuits')

    await user.clear(number())
    await user.type(number(), '24')
    await user.click(save())

    await waitFor(() => {
      expect(backend.sent).toHaveLength(1)
    })
    expect(yieldSent(backend.sent[0])).toEqual({ quantity: 24, label: 'biscuits' })
  })

  it('removes the yield of a recipe whose number is emptied', async () => {
    const backend = useEditorBackend(making({ quantity: 4, label: 'personnes' }))
    const { user } = await open('/recettes/r-1/modifier')

    await user.clear(number())
    await user.click(save())

    await waitFor(() => {
      expect(backend.sent).toHaveLength(1)
    })
    expect(yieldSent(backend.sent[0])).toEqual({})
  })

  it('refuses a number out of range, and its own link of the summary leads to it', async () => {
    const backend = useEditorBackend()
    const { user } = await open()
    await fillMinimalRecipe(user)
    await user.type(number(), '0')

    await user.click(save())

    expect(backend.sent).toEqual([])
    expect(screen.getByRole('alert')).toHaveTextContent('ce que donne la recette')
    expect(number()).toBeInvalid()
    expect(number()).toHaveAccessibleDescription(REFUSAL)
    expect(word()).toBeValid()
    await user.click(screen.getByRole('button', { name: 'Aller à ce que donne la recette' }))
    expect(number()).toHaveFocus()
  })

  it('says both refusals when the number and the word are both wrong', async () => {
    useEditorBackend()
    const { user } = await open()
    await fillMinimalRecipe(user)
    await user.type(number(), '0')
    await user.type(word(), 'a'.repeat(31))

    await user.click(save())

    for (const input of [number(), word()]) {
      expect(input).toBeInvalid()
      expect(input).toHaveAccessibleDescription(`${REFUSAL} Trop long : 30 caractères au plus.`)
    }
  })

  it('keeps a missing ingredient and a wrong yield apart, each with its own way there', async () => {
    useEditorBackend()
    const { user } = await open()
    await user.type(number(), '0')
    await user.click(save())

    await user.click(screen.getByRole('button', { name: 'Aller aux ingrédients' }))

    expect(screen.getByRole('combobox', { name: 'Ingrédient' })).toHaveFocus()
    await user.click(save())
    await user.click(screen.getByRole('button', { name: 'Aller à ce que donne la recette' }))
    expect(number()).toHaveFocus()
  })

  it('refuses a word of more than 30 characters', async () => {
    const backend = useEditorBackend()
    const { user } = await open()
    await fillMinimalRecipe(user)
    await user.type(number(), '4')
    await user.type(word(), 'a'.repeat(31))

    await user.click(save())

    expect(backend.sent).toEqual([])
    expect(word()).toBeInvalid()
    expect(word()).toHaveAccessibleDescription('Trop long : 30 caractères au plus.')
    expect(number()).toBeValid()
  })

  it('leads past the optional yield when an ingredient is what is missing', async () => {
    useEditorBackend()
    const { user } = await open()
    await user.click(screen.getByRole('button', { name: 'Retirer le groupe' }))
    await user.click(save())

    await user.click(screen.getByRole('button', { name: 'Aller aux ingrédients' }))

    expect(screen.getByRole('button', { name: 'Ajouter un groupe' })).toHaveFocus()
  })

  it('says a refusal of the server (400) and keeps what was typed', async () => {
    useEditorBackend()
    const { user } = await open()
    server.use(http.post(`${API}/recipes`, () => problemResponse(400)))
    await fillMinimalRecipe(user)
    await user.type(number(), '6')

    await user.click(save())

    expect(await screen.findByRole('alert')).toHaveTextContent('Enregistrement impossible.')
    expect(number()).toHaveValue('6')
  })

  it('keeps the yield in the draft of the device', async () => {
    useEditorBackend()
    const { user } = await open()

    await user.type(number(), '8')
    await user.click(choice('parts'))

    await waitFor(
      () => {
        expect(loadDraft(draftKey(MEMBER.userId, undefined))?.values.recipeYield).toEqual({
          quantity: '8',
          label: 'parts',
        })
      },
      { timeout: 3000 },
    )
  })

  it('has no accessibility violation, with and without a refusal', async () => {
    useEditorBackend()
    const { container, user } = await open()
    await expectNoAccessibilityViolations(container)

    await user.type(number(), '0')
    await user.click(save())

    await expectNoAccessibilityViolations(container)
  })
})
