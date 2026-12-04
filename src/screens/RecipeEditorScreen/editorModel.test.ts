import { describe, expect, it } from 'vitest'
import {
  emptyGroup,
  emptyLine,
  emptyValues,
  isBlankGroup,
  isBlankLine,
  newRecipeValues,
  quantityToText,
  valuesFromRecipe,
} from './editorModel'

const label = (category: { name?: string; parentCategoryId?: string | null }) =>
  category.parentCategoryId ? `Desserts › ${category.name}` : (category.name ?? '')

describe('quantityToText', () => {
  it.each([
    [250, '250'],
    [1.5, '1,5'],
    [0.25, '0,25'],
    [0, '0'],
    [null, ''],
    [undefined, ''],
  ])('writes %s as « %s »', (quantity, text) => {
    expect(quantityToText(quantity)).toBe(text)
  })
})

describe('newRecipeValues', () => {
  it('has the places for an ingredient and a step, and nothing written in them', () => {
    expect(newRecipeValues()).toEqual({
      ...emptyValues(),
      groups: [{ title: '', lines: [{ ingredient: null, quantity: '', unitId: '', note: '' }] }],
      steps: [{ html: '', photos: [] }],
    })
  })

  it('gives a new copy each time, so that one recipe never writes into another', () => {
    expect(newRecipeValues().groups).not.toBe(newRecipeValues().groups)
  })
})

describe('emptyValues', () => {
  it('has nothing chosen and nothing written', () => {
    expect(emptyValues()).toEqual({
      title: '',
      introduction: '',
      categories: [],
      tags: [],
      photos: [],
      groups: [],
      steps: [],
      advice: '',
      recipeYield: { quantity: '', label: '' },
    })
  })
})

describe('valuesFromRecipe', () => {
  const recipe = {
    id: 'r-1',
    title: 'Tarte fine',
    introduction: { id: 'i', text: '<p>Intro</p>' },
    recommendations: '<p>Conseil</p>',
    recipeYield: null,
    categories: [{ id: 'tartes', name: 'Tartes', parentCategoryId: 'desserts' }],
    tags: [{ id: 't-1', name: 'Fruits' }],
    coverPictures: [
      { mediaId: 'm-1', altText: 'La tarte' },
      { mediaId: 'm-2', altText: null },
    ],
    ingredientGroups: [
      {
        title: 'Pour la pâte',
        ingredients: [
          {
            ingredient: { id: 'i-1', name: 'farine' },
            quantity: 1.5,
            unit: { id: 'u-1', name: 'kilogramme', abbreviation: 'kg' },
            note: 'tamisée',
          },
          { ingredient: { id: 'i-2', name: 'sel' }, quantity: null, note: null },
        ],
      },
      { title: null, ingredients: [{ ingredient: { id: 'i-3', name: 'œuf' }, quantity: 3 }] },
    ],
    steps: [
      { instruction: '<p>Un</p>', pictures: [{ mediaId: 'm-3', altText: 'Étape' }] },
      { instruction: '<p>Deux</p>' },
    ],
  }

  it('takes what the recipe makes into its two fields', () => {
    const made = { ...recipe, recipeYield: { quantity: 12, label: 'biscuits' } }

    expect(valuesFromRecipe(made, label).recipeYield).toEqual({ quantity: '12', label: 'biscuits' })
    expect(valuesFromRecipe(recipe, label).recipeYield).toEqual({ quantity: '', label: '' })
  })

  it('takes the whole recipe into the form, in the form’s own shape', () => {
    expect(valuesFromRecipe(recipe, label)).toEqual({
      title: 'Tarte fine',
      introduction: '<p>Intro</p>',
      categories: [{ id: 'tartes', label: 'Desserts › Tartes' }],
      tags: [{ id: 't-1', label: 'Fruits' }],
      photos: [
        { mediaId: 'm-1', altText: 'La tarte' },
        { mediaId: 'm-2', altText: '' },
      ],
      groups: [
        {
          title: 'Pour la pâte',
          lines: [
            {
              ingredient: { id: 'i-1', label: 'farine' },
              quantity: '1,5',
              unitId: 'u-1',
              note: 'tamisée',
            },
            { ingredient: { id: 'i-2', label: 'sel' }, quantity: '', unitId: '', note: '' },
          ],
        },
        {
          title: '',
          lines: [{ ingredient: { id: 'i-3', label: 'œuf' }, quantity: '3', unitId: '', note: '' }],
        },
      ],
      steps: [
        { html: '<p>Un</p>', photos: [{ mediaId: 'm-3', altText: 'Étape' }] },
        { html: '<p>Deux</p>', photos: [] },
      ],
      advice: '<p>Conseil</p>',
      recipeYield: { quantity: '', label: '' },
    })
  })

  it('gives an empty form for a recipe with nothing in it, without failing', () => {
    expect(valuesFromRecipe({ recipeYield: null }, label)).toEqual(emptyValues())
  })

  it('leaves out what has no id: it could not be sent back', () => {
    const values = valuesFromRecipe(
      {
        recipeYield: null,
        categories: [{ name: 'Sans id' }],
        coverPictures: [{ altText: 'sans media' }],
        ingredientGroups: [{ ingredients: [{ quantity: 2 }] }],
      },
      label,
    )

    expect(values.categories).toEqual([])
    expect(values.photos).toEqual([])
    expect(values.groups).toEqual([{ title: '', lines: [] }])
  })
})

describe('what is blank', () => {
  it('knows a line that was only added', () => {
    expect(isBlankLine(emptyLine())).toBe(true)
  })

  it.each([
    ['an ingredient', { ingredient: { id: 'a', label: 'farine' } }],
    ['a quantity', { quantity: '2' }],
    ['a unit', { unitId: 'g' }],
    ['a note', { note: 'tamisée' }],
  ])('does not call blank a line that has %s', (_what, changes) => {
    expect(isBlankLine({ ...emptyLine(), ...changes })).toBe(false)
  })

  it('knows a group that was only added', () => {
    expect(isBlankGroup(emptyGroup())).toBe(true)
  })

  it('does not call blank a group with a title, or with a line that has something', () => {
    expect(isBlankGroup({ ...emptyGroup(), title: 'Pour la pâte' })).toBe(false)
    expect(isBlankGroup({ title: '', lines: [{ ...emptyLine(), note: 'x' }] })).toBe(false)
  })
})
