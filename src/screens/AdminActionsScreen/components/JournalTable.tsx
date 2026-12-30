import { DataCell, DataRow, DataTable } from '../../../components/DataTable/DataTable'
import type { JournalLine } from '../journalLines'
import { strings } from '../strings'
import { OutcomePill } from './OutcomePill'

const { columns } = strings
const COLUMNS = [
  { label: columns.date },
  { label: columns.action },
  { label: columns.actor },
  { label: columns.outcome },
]

/** The journal of a desktop, a row per action. */
export function JournalTable({ lines }: { lines: readonly JournalLine[] }) {
  return (
    <DataTable label={strings.title} columns={COLUMNS}>
      {lines.map(({ id, day, time, sentence, actor, outcome }) => (
        <DataRow key={id}>
          <DataCell>
            <span className="whitespace-nowrap">
              {day}, {time}
            </span>
          </DataCell>
          <DataCell>
            <b className="wrap-anywhere">{sentence}</b>
          </DataCell>
          <DataCell>
            <span className="wrap-anywhere">{actor}</span>
          </DataCell>
          <DataCell>
            <OutcomePill outcome={outcome} />
          </DataCell>
        </DataRow>
      ))}
    </DataTable>
  )
}
