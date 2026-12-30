import { byDay, type JournalLine } from '../journalLines'
import { OutcomePill } from './OutcomePill'

/** The journal of a phone: a heading per day, a few lines per action. */
export function JournalDays({ lines }: { lines: readonly JournalLine[] }) {
  return byDay(lines).map(({ day, lines: dayLines }) => (
    <section key={day} aria-label={day}>
      <h2 className="pb-2 font-title text-dialog-title">{day}</h2>
      <ul>
        {dayLines.map(({ id, sentence, time, actor, outcome }) => (
          <li key={id} className="flex flex-col gap-1.5 border-t border-paper-300 py-3.5">
            <p className="text-body font-bold wrap-anywhere">{sentence}</p>
            <OutcomePill outcome={outcome} />
            <p className="text-detail text-ink-700">
              {time} · {actor}
            </p>
          </li>
        ))}
      </ul>
    </section>
  ))
}
