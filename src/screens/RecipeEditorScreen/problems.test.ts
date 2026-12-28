import { describe, expect, it } from 'vitest'
import { emptyValues } from './editorModel'
import { editorSchema } from './editorSchema'
import { validValues } from './editorFixtures'
import { problemCounts, problemsOf, summaryText } from './problems'

type Values = ReturnType<typeof validValues>

function messagesAt(values: ReturnType<typeof validValues>, first: string): string[] {
  const result = editorSchema.safeParse(values)
  if (result.success) return []
  return result.error.issues
    .filter((issue) => issue.path[0] === first)
    .map((issue) => issue.message)
}

const making = (quantity: string, label = '') => ({
  ...validValues(),
  recipeYield: { quantity, label },
})

describe('what the recipe makes', () => {
  it.each(['', '  ', '1', ' 4 ', '999'])('accepts « %s » as a number', (quantity) => {
    expect(editorSchema.safeParse(making(quantity)).success).toBe(true)
  })

  it.each(['0', '1000', '12,5', '12.5', '-2', 'quatre'])('refuses « %s »', (quantity) => {
    expect(messagesAt(making(quantity), 'recipeYield')).toEqual([
      'Un nombre de 1 à 999, ou laisse vide.',
    ])
  })

  it('takes a word of 30 characters at most, spaces around apart', () => {
    expect(editorSchema.safeParse(making('4', `  ${'a'.repeat(30)}  `)).success).toBe(true)
    expect(messagesAt(making('4', 'a'.repeat(31)), 'recipeYield')).toEqual([
      'Trop long : 30 caractères au plus.',
    ])
  })

  it('is one thing to correct, counted with the ingredients, with a way of its own', () => {
    const values = making('0', 'a'.repeat(31))

    expect(problemsOf(values)).toEqual([
      expect.objectContaining({
        anchor: 'yield',
        label: 'ce que donne la recette',
        link: 'Aller à ce que donne la recette',
      }),
    ])
    expect(summaryText(problemsOf(values))).toBe(
      'Il reste 1 chose à corriger : ce que donne la recette.',
    )
    expect(problemCounts(values)).toEqual({ ingredients: 1 })
  })

  it('is named before a missing ingredient, since it is higher on the page', () => {
    const values = { ...making('0'), groups: [] }

    expect(problemsOf(values).map(({ anchor }) => anchor)).toEqual(['yield', 'ingredients'])
  })
})

describe('the rules of a recipe', () => {
  it('accepts a complete recipe', () => {
    expect(editorSchema.safeParse(validValues()).success).toBe(true)
    expect(problemsOf(validValues())).toEqual([])
  })

  it('says what is missing from a blank form, in the order of the page', () => {
    const problems = problemsOf(emptyValues())

    expect(problems.map(({ label }) => label)).toEqual([
      'un titre',
      'une catégorie',
      'un ingrédient',
      'une étape',
    ])
    expect(problems.map(({ link }) => link)).toEqual([
      'Aller au titre',
      'Aller aux catégories',
      'Aller aux ingrédients',
      'Aller aux étapes',
    ])
    expect(summaryText(problems)).toBe(
      'Il manque 4 choses : un titre, une catégorie, un ingrédient, une étape.',
    )
  })

  it('says one thing in the singular', () => {
    const values = validValues()
    values.categories = []

    expect(summaryText(problemsOf(values))).toBe('Il manque 1 chose : une catégorie.')
  })

  describe('the title', () => {
    it.each([[''], ['   ']])('is required (« %s »)', (title) => {
      const values = validValues()
      values.title = title

      expect(messagesAt(values, 'title')).toEqual(['Le titre est obligatoire.'])
    })

    it('has 200 characters at most', () => {
      const values = validValues()
      values.title = 'a'.repeat(201)

      expect(messagesAt(values, 'title')).toEqual(['Trop long : 200 caractères au plus.'])
      expect(summaryText(problemsOf(values))).toBe(
        'Il reste 1 chose à corriger : un titre plus court.',
      )
    })

    it('may be exactly 200 characters', () => {
      const values = validValues()
      values.title = 'a'.repeat(200)

      expect(messagesAt(values, 'title')).toEqual([])
    })
  })

  describe('the ingredients', () => {
    it('needs a group, and a line in each group', () => {
      const none = validValues()
      none.groups = []
      const empty = validValues()
      empty.groups = [{ title: '', lines: [] }]

      expect(messagesAt(none, 'groups')).toEqual(['Ajoute au moins un groupe avec un ingrédient.'])
      expect(messagesAt(empty, 'groups')).toEqual(['Ajoute au moins un ingrédient à ce groupe.'])
      expect(problemsOf(none).map(({ label }) => label)).toEqual(['un ingrédient'])
      expect(problemsOf(empty).map(({ label }) => label)).toEqual(['un ingrédient'])
    })

    it('needs the ingredient of a line to be chosen', () => {
      const values = validValues()
      values.groups = [
        { title: '', lines: [{ ingredient: null, quantity: '', unitId: '', note: '' }] },
      ]

      expect(messagesAt(values, 'groups')).toEqual([
        'Choisis un ingrédient de la liste, ou crée-le.',
      ])
      expect(problemsOf(values).map(({ label }) => label)).toEqual(['un ingrédient à compléter'])
    })

    it.each([
      ['abc', 'La quantité doit être un nombre, par exemple 250 ou 1,5.'],
      ['1,5,2', 'La quantité doit être un nombre, par exemple 250 ou 1,5.'],
      ['-2', 'La quantité ne peut pas être négative.'],
    ])('refuses the quantity « %s »', (quantity, message) => {
      const values = validValues()
      const [first] = values.groups
      if (first?.lines[0] === undefined) throw new Error('fixture without a line')
      first.lines[0].quantity = quantity

      expect(messagesAt(values, 'groups')).toEqual([message])
    })

    it.each([[''], ['250'], ['1,5'], ['0']])('accepts the quantity « %s »', (quantity) => {
      const values = validValues()
      const [first] = values.groups
      if (first?.lines[0] === undefined) throw new Error('fixture without a line')
      first.lines[0].quantity = quantity

      expect(messagesAt(values, 'groups')).toEqual([])
    })

    it('limits a group title and a note to 200 characters', () => {
      const values = validValues()
      const [first] = values.groups
      if (first?.lines[0] === undefined) throw new Error('fixture without a line')
      first.title = 'a'.repeat(201)
      first.lines[0].note = 'a'.repeat(201)

      expect(messagesAt(values, 'groups')).toEqual([
        'Trop long : 200 caractères au plus.',
        'La note est trop longue : 200 caractères au plus.',
      ])
      expect(problemsOf(values).map(({ label }) => label)).toEqual(['un champ à corriger'])
    })
  })

  describe('the steps', () => {
    it('needs one, and the text of each', () => {
      const none = validValues()
      none.steps = []
      const blank = validValues()
      blank.steps = [{ html: '', photos: [] }]

      expect(messagesAt(none, 'steps')).toEqual(['Ajoute au moins une étape.'])
      expect(messagesAt(blank, 'steps')).toEqual(['Écris au moins une phrase pour cette étape.'])
      expect(problemsOf(none).map(({ label }) => label)).toEqual(['une étape'])
      expect(problemsOf(blank).map(({ label }) => label)).toEqual(['une étape à écrire'])
    })
  })

  it('limits the description of a photo to 500 characters, on the cover and in a step', () => {
    const values = validValues()
    values.photos = [{ mediaId: 'm-1', altText: 'a'.repeat(501) }]
    const [step] = values.steps
    if (step === undefined) throw new Error('fixture without a step')
    step.photos = [{ mediaId: 'm-2', altText: 'a'.repeat(501) }]

    expect(messagesAt(values, 'photos')).toEqual(['Trop long : 500 caractères au plus.'])
    expect(messagesAt(values, 'steps')).toEqual(['Trop long : 500 caractères au plus.'])
  })

  describe('the limits of the server (SEC-015)', () => {
    const times = <T>(count: number, item: (index: number) => T): T[] =>
      Array.from({ length: count }, (_, index) => item(index))
    const choice = (index: number) => ({ id: `c-${index}`, label: `Choix ${index}` })
    const photo = (index: number) => ({ mediaId: `m-${index}`, altText: '' })

    it('accepts each limit reached exactly', () => {
      const values = validValues()
      values.categories = times(20, choice)
      values.tags = times(30, choice)
      values.photos = times(10, photo)
      const [group] = values.groups
      const [step] = values.steps
      if (group === undefined || step === undefined) throw new Error('fixture without a group')
      values.groups = times(20, () => group)
      group.lines = times(50, () => ({
        ...group.lines[0],
        ingredient: choice(0),
        quantity: '1',
        unitId: '',
        note: '',
      }))
      step.photos = times(10, photo)
      step.html = 'a'.repeat(20_000)
      values.steps = times(100, () => step)
      values.introduction = 'a'.repeat(20_000)
      values.advice = 'a'.repeat(20_000)

      expect(problemsOf(values)).toEqual([])
    })

    it.each([
      [
        'categories',
        'Trop de catégories : 20 au plus.',
        (values: Values) => {
          values.categories = times(21, choice)
        },
      ],
      [
        'tags',
        'Trop de tags : 30 au plus.',
        (values: Values) => {
          values.tags = times(31, choice)
        },
      ],
      [
        'photos',
        'Trop de photos : 10 au plus.',
        (values: Values) => {
          values.photos = times(11, photo)
        },
      ],
      [
        'introduction',
        'Ce texte est trop long pour être enregistré : raccourcis-le.',
        (values: Values) => {
          values.introduction = 'a'.repeat(20_001)
        },
      ],
      [
        'advice',
        'Ce texte est trop long pour être enregistré : raccourcis-le.',
        (values: Values) => {
          values.advice = 'a'.repeat(20_001)
        },
      ],
    ])('says when %s are over the limit', (section, sentence, overdo) => {
      const values = validValues()
      overdo(values)

      expect(messagesAt(values, section)).toEqual([sentence])
      expect(problemsOf(values).map(({ label }) => label)).toEqual([
        'un élément en trop ou un texte trop long',
      ])
    })

    it.each([
      [
        'groups',
        'Trop de groupes : 20 au plus.',
        (values: Values) => {
          const [group] = values.groups
          if (group === undefined) throw new Error('fixture without a group')
          values.groups = times(21, () => group)
        },
      ],
      [
        'groups',
        'Trop d’ingrédients dans ce groupe : 50 au plus.',
        (values: Values) => {
          const [group] = values.groups
          if (group === undefined) throw new Error('fixture without a group')
          group.lines = times(51, () => ({
            ingredient: choice(0),
            quantity: '1',
            unitId: '',
            note: '',
          }))
        },
      ],
      [
        'steps',
        'Trop d’étapes : 100 au plus.',
        (values: Values) => {
          const [step] = values.steps
          if (step === undefined) throw new Error('fixture without a step')
          values.steps = times(101, () => step)
        },
      ],
      [
        'steps',
        'Trop de photos pour cette étape : 10 au plus.',
        (values: Values) => {
          const [step] = values.steps
          if (step === undefined) throw new Error('fixture without a step')
          step.photos = times(11, photo)
        },
      ],
      [
        'steps',
        'Ce texte est trop long pour être enregistré : raccourcis-le.',
        (values: Values) => {
          const [step] = values.steps
          if (step === undefined) throw new Error('fixture without a step')
          step.html = 'a'.repeat(20_001)
        },
      ],
    ])('says when the %s hold too much: « %s »', (section, sentence, overdo) => {
      const values = validValues()
      overdo(values)

      expect(messagesAt(values, section)).toEqual([sentence])
      expect(problemsOf(values).map(({ label }) => label)).toEqual([
        'un élément en trop ou un texte trop long',
      ])
    })
  })

  it('does not ask for tags, an introduction, photos or a tip', () => {
    const values = validValues()
    values.tags = []
    values.introduction = ''
    values.photos = []
    values.advice = ''

    expect(problemsOf(values)).toEqual([])
  })

  it('asks for what is not missing but cannot be accepted with a different sentence', () => {
    const values = validValues()
    values.categories = []
    values.title = 'a'.repeat(250)

    expect(summaryText(problemsOf(values))).toBe(
      'Il reste 2 choses à corriger : un titre plus court, une catégorie.',
    )
  })
})

describe('problemCounts', () => {
  it('has nothing to count for a complete recipe', () => {
    expect(problemCounts(validValues())).toEqual({})
  })

  it('counts what is missing in each section, as the summary does', () => {
    expect(problemCounts(emptyValues())).toEqual({ informations: 2, ingredients: 1, steps: 1 })
  })

  it('counts a kind of defect once, however many lines have it', () => {
    const values = validValues()
    values.groups = [
      {
        title: '',
        lines: [
          { ingredient: null, quantity: '', unitId: '', note: '' },
          { ingredient: null, quantity: '', unitId: '', note: '' },
        ],
      },
    ]

    expect(problemCounts(values)).toEqual({ ingredients: 1 })
  })

  it('puts a description of a cover photo in photos, and one of a step photo in the steps', () => {
    const values = validValues()
    values.photos = [{ mediaId: 'm-1', altText: 'a'.repeat(501) }]
    values.steps = [
      { html: '<p>Mélange.</p>', photos: [{ mediaId: 'm-2', altText: 'b'.repeat(501) }] },
    ]

    expect(problemCounts(values)).toEqual({ photos: 1, steps: 1 })
  })
})
