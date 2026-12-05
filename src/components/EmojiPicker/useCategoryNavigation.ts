import type { EmojiData } from 'frimousse'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { REDUCED_MOTION_QUERY } from '../../lib/breakpoints'
import { activeCategory, categoryPositions } from '../../lib/emoji/categoryPositions'
import { useMediaQuery } from '../../lib/useMediaQuery'

/** The height of a row of emojis (the 56 px cell) and of a category's title (`h-10`): fixed, so a category's place is arithmetic. */
const ROW_PX = 56
const TITLE_PX = 40
/** How many frames the list is given to be tall enough to be scrolled to its first position (about two seconds). */
const PLACING_FRAMES = 120

/**
 * What the pills of the categories need: which category is being read as the list scrolls, and how
 * to scroll it to another. The list opens on the category of the emoji already chosen.
 */
export function useCategoryNavigation(
  data: EmojiData,
  columns: number,
  viewportRef: RefObject<HTMLDivElement | null>,
  chosen: string | undefined,
) {
  const positions = useMemo(
    () => categoryPositions(data, columns, ROW_PX, TITLE_PX),
    [data, columns],
  )
  const chosenCategory = data.emojis.find((emoji) => emoji.emoji === chosen)?.category
  const [active, setActive] = useState<number | undefined>(chosenCategory ?? positions[0]?.index)
  const instant = useMediaQuery(REDUCED_MOTION_QUERY)
  const placed = useRef(false)

  // On opening, the list is put on the category of the emoji in force, once. The list is laid out a few
  // frames after it is mounted, and until then it is too short to go there: it is asked again until it has.
  useEffect(() => {
    if (placed.current) return undefined
    const top = positions.find((position) => position.index === chosenCategory)?.top
    if (top === undefined) return undefined
    let frame = 0
    let tries = 0
    const place = () => {
      const viewport = viewportRef.current
      // Whoever asks for another place in the meantime (a pill, a search) ends the placing.
      if (viewport === null || placed.current) return
      viewport.scrollTo({ top, behavior: 'instant' })
      tries += 1
      if (viewport.scrollTop >= top - 1 || tries >= PLACING_FRAMES) placed.current = true
      else frame = requestAnimationFrame(place)
    }
    place()
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [positions, chosenCategory, viewportRef])

  const onScroll = useCallback(
    (viewport: HTMLElement) => {
      const atEnd = viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1
      setActive(activeCategory(positions, viewport.scrollTop, atEnd))
    },
    [positions],
  )

  const goTo = useCallback(
    (category: number) => {
      const top = positions.find((position) => position.index === category)?.top
      if (top === undefined) return
      // Asking for a category ends the placing of the first one.
      placed.current = true
      setActive(category)
      viewportRef.current?.scrollTo({ top, behavior: instant ? 'instant' : 'smooth' })
    },
    [positions, viewportRef, instant],
  )

  /** A new search (or none any more) shows its list from the top: the pill is the first category's again. */
  const resetToTop = useCallback(() => {
    placed.current = true
    viewportRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    setActive(positions[0]?.index)
  }, [positions, viewportRef])

  return { active, onScroll, goTo, resetToTop }
}
