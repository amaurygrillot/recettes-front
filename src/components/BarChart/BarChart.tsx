import { useState } from 'react'
import { chartTicks } from '../../lib/chartScale'
import { classNames } from '../../lib/classNames'
import { formatNumber } from '../../lib/formatNumber'

export interface ChartBar {
  key: string
  /** Under the bar: « 22–28 », « D ». */
  short: string
  /** In full: « 22–28 déc. ». */
  long: string
  /** Absent when it is not known, which is not 0: nothing is drawn. */
  value: number | undefined
  /** The same part of the period before. */
  previous: number | undefined
}

export interface BarChartProps {
  /** Says what it shows; the numbers themselves are given in words beside it (`ChartCard`). */
  label: string
  bars: readonly ChartBar[]
  legend: { current: string; previous: string }
}

// How wide the bars are together on the narrowest phone, and a character of their labels, in px.
const NARROWEST = 260
const CHARACTER = 8
const LABEL_GAP = 8

/** One label out of how many is written, so that they never touch. */
function labelStep(bars: readonly ChartBar[]): number {
  const longest = Math.max(1, ...bars.map(({ short }) => short.length))
  const fitting = Math.floor(NARROWEST / (longest * CHARACTER + LABEL_GAP))
  return Math.ceil(bars.length / fitting)
}

const KEY = 'inline-block h-3.5 w-4.5 shrink-0 border-2'
const PREVIOUS = 'border-dashed border-ink-500'
const CURRENT = 'border-ink-900 bg-butter-300'

/**
 * Bars, with the period before as a dashed outline behind each. The number of one is shown over it: the last one's,
 * until another is pointed at or touched.
 */
export function BarChart({ label, bars, legend }: BarChartProps) {
  const [pointed, setPointed] = useState<string>()
  const shown = pointed ?? bars.findLast(({ value }) => value !== undefined)?.key
  const highest = Math.max(1, ...bars.flatMap(({ value = 0, previous = 0 }) => [value, previous]))
  const share = (value: number) => `${((100 * value) / highest).toString()}%`
  const step = labelStep(bars)
  const compared = bars.some(({ previous }) => previous !== undefined)

  return (
    <div className="flex flex-col gap-3">
      <div role="img" aria-label={label} className="pt-10">
        <div className="flex pr-3 text-caption text-ink-700">
          <div className="relative h-32 w-10 shrink-0">
            {chartTicks(highest).map((tick) => (
              <span
                key={tick}
                style={{ bottom: share(tick) }}
                className="absolute right-2 translate-y-1/2"
              >
                {formatNumber(tick)}
              </span>
            ))}
          </div>
          <div className="relative h-32 min-w-0 flex-1 border-b-2 border-ink-900">
            {chartTicks(highest)
              .slice(1)
              .map((tick) => (
                <span
                  key={tick}
                  style={{ bottom: share(tick) }}
                  className="absolute inset-x-0 border-t-2 border-paper-300"
                />
              ))}
            <div className="relative flex h-full">
              {bars.map(({ key, value, previous }) => (
                <div
                  key={key}
                  className="relative flex-1"
                  onPointerEnter={() => {
                    setPointed(value === undefined ? undefined : key)
                  }}
                >
                  <div className="absolute inset-x-[10%] bottom-0 mx-auto h-full max-w-14">
                    {previous !== undefined && previous > 0 && (
                      <span
                        style={{ height: share(previous) }}
                        className={classNames(
                          'absolute inset-x-0 bottom-0 border-2 border-b-0',
                          PREVIOUS,
                        )}
                      />
                    )}
                    {value !== undefined && value > 0 && (
                      <span
                        style={{ height: share(value) }}
                        className={classNames(
                          'rounded-t-sm absolute inset-x-[6%] bottom-0 border-2 border-b-0',
                          key === shown ? 'border-ink-900 bg-butter-400' : CURRENT,
                        )}
                      />
                    )}
                  </div>
                  {value !== undefined && key === shown && (
                    <span
                      style={{ bottom: share(value) }}
                      className="absolute left-1/2 mb-2 -translate-x-1/2 rounded-notice bg-ink-900 px-2.5 py-0.5 text-body font-bold text-paper-50"
                    >
                      {formatNumber(value)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex pt-1.5 pr-3 pl-10 text-caption text-ink-700">
          {bars.map(({ key, short }, index) => (
            <span key={key} className="flex w-0 flex-1 justify-center whitespace-nowrap">
              {(bars.length - 1 - index) % step === 0 ? short : ''}
            </span>
          ))}
        </div>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-detail text-ink-700">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className={classNames(KEY, 'rounded-sm', CURRENT)} />
          {legend.current}
        </span>
        {compared && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={classNames(KEY, PREVIOUS)} />
            {legend.previous}
          </span>
        )}
      </p>
    </div>
  )
}
