import { describe, expect, it } from 'vitest'
import { EMPTY_CRITERIA, type SearchCriteria } from '../searchCriteria'
import { toRecipeFilters, type SearchScope } from './recipeFilters'

const ALL: SearchScope = { kind: 'all' }
const MINE: SearchScope = { kind: 'mine', authorId: 'u-42' }

describe('toRecipeFilters', () => {
  it('asks for the newest first when nothing else is said', () => {
    expect(toRecipeFilters(EMPTY_CRITERIA, ALL)).toEqual({
      sortBy: 'CREATED_AT',
      direction: 'DESC',
    })
  })

  it.each([
    ['recent', 'CREATED_AT', 'DESC'],
    ['modified', 'UPDATED_AT', 'DESC'],
    ['title-asc', 'TITLE', 'ASC'],
    ['title-desc', 'TITLE', 'DESC'],
  ] as const)('maps the order %s to %s %s', (sort, sortBy, direction) => {
    expect(toRecipeFilters({ ...EMPTY_CRITERIA, sort }, ALL)).toEqual({ sortBy, direction })
  })

  it('sends every criterion that is set, the text and the author trimmed', () => {
    const criteria: SearchCriteria = {
      query: '  tarte ',
      categoryId: 'c-1',
      tagIds: ['t-1', 't-2'],
      ingredientIds: ['i-1', 'i-2'],
      author: ' Odile ',
      sort: 'recent',
    }

    expect(toRecipeFilters(criteria, ALL)).toEqual({
      sortBy: 'CREATED_AT',
      direction: 'DESC',
      title: 'tarte',
      categoryId: 'c-1',
      tagIds: ['t-1', 't-2'],
      ingredientIds: ['i-1', 'i-2'],
      authorName: 'Odile',
    })
  })

  it('asks for the recipes that carry every tag, and for nothing when there is none', () => {
    expect(toRecipeFilters({ ...EMPTY_CRITERIA, tagIds: ['t-1', 't-2'] }, ALL)).toHaveProperty(
      'tagIds',
      ['t-1', 't-2'],
    )
    expect(toRecipeFilters(EMPTY_CRITERIA, ALL)).not.toHaveProperty('tagIds')
  })

  it('asks for the recipes that use every ingredient, and for nothing when there is none', () => {
    expect(toRecipeFilters({ ...EMPTY_CRITERIA, ingredientIds: ['i-1'] }, ALL)).toHaveProperty(
      'ingredientIds',
      ['i-1'],
    )
    expect(toRecipeFilters(EMPTY_CRITERIA, ALL)).not.toHaveProperty('ingredientIds')
  })

  it('leaves out a blank text or author rather than filtering on nothing', () => {
    const filters = toRecipeFilters({ ...EMPTY_CRITERIA, query: '   ', author: '  ' }, ALL)

    expect(filters).not.toHaveProperty('title')
    expect(filters).not.toHaveProperty('authorName')
  })

  it('asks for a category with the recipes filed beneath it: it says nothing of the subcategories', () => {
    const filters = toRecipeFilters({ ...EMPTY_CRITERIA, categoryId: 'c-1' }, ALL)

    expect(filters).toHaveProperty('categoryId', 'c-1')
    expect(filters).not.toHaveProperty('includeSubcategories')
  })

  describe('in « Mes recettes »', () => {
    it('filters on the member by id', () => {
      expect(toRecipeFilters(EMPTY_CRITERIA, MINE)).toMatchObject({ authorId: 'u-42' })
    })

    it('ignores an author text carried by the address: it must not widen the list', () => {
      const filters = toRecipeFilters({ ...EMPTY_CRITERIA, author: 'Hugo' }, MINE)

      expect(filters).toMatchObject({ authorId: 'u-42' })
      expect(filters).not.toHaveProperty('authorName')
    })
  })

  it('does not filter on an author id in the plain search', () => {
    expect(toRecipeFilters(EMPTY_CRITERIA, ALL)).not.toHaveProperty('authorId')
  })
})

describe('toRecipeFilters in a list', () => {
  const LIST: SearchScope = { kind: 'list', listId: 'l-1' }

  it.each([
    ['added-recent', 'DESC'],
    ['added-first', 'ASC'],
  ] as const)('orders « %s » by when the recipe was added, %s', (sort, direction) => {
    expect(toRecipeFilters({ ...EMPTY_CRITERIA, sort }, LIST)).toMatchObject({
      sortBy: 'ADDED_AT',
      direction,
    })
  })

  it('keeps the author, and says nothing of the list: the content hook adds it', () => {
    const filters = toRecipeFilters({ ...EMPTY_CRITERIA, author: 'Hugo' }, LIST)

    expect(filters).toMatchObject({ authorName: 'Hugo' })
    expect(filters).not.toHaveProperty('listId')
    expect(filters).not.toHaveProperty('authorId')
  })
})
