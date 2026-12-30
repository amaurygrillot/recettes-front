import { useCategoryHierarchy, useTags, useUnits } from '../../api/referenceData'
import { useVocabularyUsage, type WordKind } from '../../api/vocabulary'
import { categoryNodesOf, type CategoryNode } from '../../app/categoryNodes'
import { normalizeText } from '../../lib/normalizeText'

/** A category, a tag or a unit, as the page lists it. */
export interface Word {
  id: string
  name: string
  /** How many recipes use it. */
  count: number
  /** The categories above it, outermost first: how far it is indented, and what it cannot be filed under. */
  ancestors: readonly { id: string; name: string }[]
  hasChildren: boolean
  abbreviation: string | undefined
  /** A unit that is never written (« 3 œufs »): kept as it is. */
  hidden: boolean | undefined
}

type Counts = Record<string, number>
const byName = (first: Word, second: Word) => first.name.localeCompare(second.name, 'fr')

/** The tree laid flat: each category followed by what is filed under it. */
export function categoryWords(
  nodes: readonly CategoryNode[],
  counts: Counts,
  ancestors: Word['ancestors'] = [],
): Word[] {
  return nodes.flatMap(({ id, name, children }) => [
    {
      id,
      name,
      count: counts[id] ?? 0,
      ancestors,
      hasChildren: children.length > 0,
      abbreviation: undefined,
      hidden: undefined,
    },
    ...categoryWords(children, counts, [...ancestors, { id, name }]),
  ])
}

interface FlatEntry {
  id?: string
  name?: string
  abbreviation?: string | null
  hidden?: boolean
}

function flatWords(entries: readonly FlatEntry[], counts: Counts): Word[] {
  return entries
    .flatMap(({ id, name, abbreviation, hidden }) =>
      id && name
        ? [
            {
              id,
              name,
              count: counts[id] ?? 0,
              ancestors: [],
              hasChildren: false,
              abbreviation: abbreviation ?? undefined,
              hidden,
            },
          ]
        : [],
    )
    .sort(byName)
}

/** Every word of a kind with its count; both are waited for: a count that is not known is not « pas encore utilisée ». */
export function useWords(kind: WordKind) {
  const categories = useCategoryHierarchy()
  const tags = useTags()
  const units = useUnits()
  const usage = useVocabularyUsage()
  const source = { categories, tags, units }[kind]
  const retry = () => {
    if (source.isError) void source.refetch()
    if (usage.isError) void usage.refetch()
  }

  function wordsOf(): Word[] | undefined {
    if (usage.data === undefined) return undefined
    const counts = usage.data[kind]
    if (kind === 'categories') {
      return categories.data && categoryWords(categoryNodesOf(categories.data), counts)
    }
    const entries = kind === 'tags' ? tags.data : units.data
    return entries && flatWords(entries, counts)
  }
  return { words: wordsOf(), failed: source.isError || usage.isError, retry }
}

/** The word that already has this name, whatever the capitals and the accents: as the list writes it. */
export function sameNameIn(words: readonly Word[], name: string): string {
  const wanted = normalizeText(name)
  return words.find((word) => normalizeText(word.name) === wanted)?.name ?? name
}
