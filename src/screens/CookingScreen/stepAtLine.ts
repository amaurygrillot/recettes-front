export interface CardEdges {
  top: number
  bottom: number
}

/**
 * The step, counted from 1, whose card the line crosses, or else is the nearest to. A card taller than the
 * list therefore keeps the focus until the next one reaches the line, however far its own middle is.
 */
export function stepAtLine(cards: readonly CardEdges[], line: number): number | undefined {
  let nearest: number | undefined
  let shortest = Number.POSITIVE_INFINITY
  cards.forEach(({ top, bottom }, index) => {
    const distance = Math.max(top - line, line - bottom, 0)
    if (distance < shortest) {
      shortest = distance
      nearest = index + 1
    }
  })
  return nearest
}
