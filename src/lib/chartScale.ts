const MOST_STEPS = 4
const NICE = [1, 2, 5, 10]

/** The whole numbers written beside a chart whose highest bar is `highest`: 0, 100, 200, 300 for 372. */
export function chartTicks(highest: number): number[] {
  const rough = highest / MOST_STEPS
  const power = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(rough, 1))))
  const step = power * (NICE.find((factor) => factor * power >= rough) ?? 10)
  return Array.from({ length: Math.floor(highest / step) + 1 }, (_, index) => index * step)
}
