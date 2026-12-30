import { useState } from 'react'
import { BarChart, type BarChartProps, type ChartBar } from '../../components/BarChart/BarChart'
import { Button } from '../../components/Button/Button'
import { formatNumber } from '../../lib/formatNumber'
import { AdminCard } from './AdminCard'
import { strings } from './strings'

const { chart } = strings

export interface ChartCardProps extends Pick<BarChartProps, 'bars' | 'legend'> {
  title: string
  /** What to know to read it: « Visites comptées depuis le 30 déc. 2026. » */
  note?: string | undefined
}

/** A chart, or the same in numbers: for whoever reads bars badly, or not at all, or wants the exact one. */
export function ChartCard({ title, bars, legend, note }: ChartCardProps) {
  const [inNumbers, setInNumbers] = useState(false)
  return (
    <AdminCard title={inNumbers ? chart.inNumbers(title) : title}>
      {inNumbers ? (
        <Numbers label={title} bars={bars} />
      ) : (
        <BarChart label={chart.description(title)} bars={bars} legend={legend} />
      )}
      {note !== undefined && <p className="text-detail text-ink-700">{note}</p>}
      <Button
        variant="quiet"
        size="medium"
        onClick={() => {
          setInNumbers(!inNumbers)
        }}
      >
        {inNumbers ? chart.seeChart : chart.seeNumbers}
      </Button>
    </AdminCard>
  )
}

function inWords(count: number | undefined): string {
  return count === undefined ? chart.unknown : formatNumber(count)
}

function Numbers({ label, bars }: { label: string; bars: readonly ChartBar[] }) {
  return (
    <table aria-label={label} className="w-full border-collapse text-left text-body">
      <thead className="sr-only">
        <tr>
          <th scope="col">{chart.columns.period}</th>
          <th scope="col">{chart.columns.count}</th>
          <th scope="col">{chart.columns.previous}</th>
        </tr>
      </thead>
      <tbody>
        {bars.map(({ key, long, value, previous }) => (
          <tr key={key} className="border-t border-paper-300">
            <th scope="row" className="h-12 pr-2 font-normal">
              {long}
            </th>
            <td className="px-2 font-bold">{inWords(value)}</td>
            <td className="pl-2 text-detail text-ink-700">{chart.before(inWords(previous))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
