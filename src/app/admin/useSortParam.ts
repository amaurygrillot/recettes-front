import { useSearchParams } from 'react-router'
import { useParamChange } from './useParamChange'

type Direction = 'ASC' | 'DESC'

/** A column a list can be ordered by: the way it is first ordered, and each way in words. */
export interface SortWords {
  first: Direction
  ASC: string
  DESC: string
}

const PARAMETER = 'tri'

const opposite = (direction: Direction): Direction => (direction === 'ASC' ? 'DESC' : 'ASC')

/**
 * How a list of the administration is ordered, kept in the address (« ?tri=USERNAME-ASC »). `offered`, the default
 * first, are the columns a drop-down gives, each in its first way, and `bothWays` those it gives in the other one too; the
 * headers of the table give every column both ways.
 */
export function useSortParam<Key extends string>(
  words: Readonly<Record<Key, SortWords>>,
  offered: readonly [NoInfer<Key>, ...NoInfer<Key>[]],
  bothWays: readonly NoInfer<Key>[] = [],
) {
  const [params] = useSearchParams()
  const change = useParamChange()
  const isKey = (value: string | undefined): value is Key =>
    value !== undefined && Object.hasOwn(words, value)
  const optionOf = (key: Key, direction: Direction) => ({
    value: `${key}-${direction}`,
    label: words[key][direction],
  })

  const [asked, way] = (params.get(PARAMETER) ?? '').split('-')
  const sortBy = isKey(asked) ? asked : offered[0]
  const askedWay = way === 'ASC' ? 'ASC' : 'DESC'
  const direction: Direction = isKey(asked) ? askedWay : words[sortBy].first
  const current = optionOf(sortBy, direction)
  const options = offered.flatMap((key) => {
    const { first } = words[key]
    const ways: Direction[] = bothWays.includes(key) ? [first, opposite(first)] : [first]
    return ways.map((each) => optionOf(key, each))
  })
  const isDefault = current.value === options[0]?.value

  const choose = (next: string) => {
    change({ [PARAMETER]: next === options[0]?.value ? undefined : next })
  }

  return {
    sortBy,
    direction,
    isDefault,
    /** For the drop-down; an order that came from a header is added to it, so that it never says another one. */
    value: current.value,
    options: options.some(({ value }) => value === current.value) ? options : [...options, current],
    choose,
    /** For a header: its way now, and what a press asks for. */
    column: (key: Key) => {
      const shown = key === sortBy ? direction : undefined
      return {
        direction: shown,
        onSort: () => {
          choose(`${key}-${shown === undefined ? words[key].first : opposite(shown)}`)
        },
      }
    },
  }
}
