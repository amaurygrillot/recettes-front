import { useState } from 'react'
import type { Period } from '../../api/statistics'
import { BottomSheet } from '../../components/BottomSheet/BottomSheet'
import { Button } from '../../components/Button/Button'
import { SegmentButtons } from '../../components/SegmentButtons/SegmentButtons'
import { TextField } from '../../components/TextField/TextField'
import { formatDay } from '../../lib/formatDays'
import { periodBefore, periodProblem, type PeriodState } from './period'
import { strings } from './strings'

const { choices, dates: words, label } = strings.period
const OPTIONS = [
  { value: 'week', label: choices.week },
  { value: 'month', label: choices.month },
  { value: 'year', label: choices.year },
  { value: 'custom', label: choices.custom },
] as const

/** « 7 j, 30 j, 12 mois, Autre »: what every figure of the page is about. */
export function PeriodPicker({ state }: { state: PeriodState }) {
  const [asking, setAsking] = useState(false)
  const close = () => {
    setAsking(false)
  }
  return (
    <div className="w-full desktop:w-auto">
      <SegmentButtons
        label={label}
        options={OPTIONS}
        value={state.choice}
        onChoose={(choice) => {
          if (choice === 'custom') setAsking(true)
          else state.choose(choice)
        }}
      />
      <BottomSheet
        open={asking}
        title={words.title}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <DatesForm
          initial={state.period}
          today={state.today}
          onCancel={close}
          onShow={(dates) => {
            state.chooseDates(dates)
            close()
          }}
        />
      </BottomSheet>
    </div>
  )
}

interface DatesFormProps {
  initial: Period
  today: string
  onShow: (dates: Period) => void
  onCancel: () => void
}

/** Two dates, picked in the calendar of the phone. What is wrong is said on asking, then goes as it is put right. */
function DatesForm({ initial, today, onShow, onCancel }: DatesFormProps) {
  const [dates, setDates] = useState(initial)
  const [submitted, setSubmitted] = useState(false)
  const problem = periodProblem(dates, today)
  const before = problem === undefined ? periodBefore(dates) : undefined

  return (
    <form
      noValidate
      className="flex flex-col gap-4 pt-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (problem === undefined) onShow(dates)
      }}
    >
      <TextField
        type="date"
        label={words.from}
        max={today}
        value={dates.from}
        onChange={({ target }) => {
          setDates({ ...dates, from: target.value })
        }}
      />
      <TextField
        type="date"
        label={words.to}
        max={today}
        value={dates.to}
        onChange={({ target }) => {
          setDates({ ...dates, to: target.value })
        }}
        error={submitted ? problem : undefined}
        hint={before && words.compared(formatDay(before.from), formatDay(before.to))}
      />
      <Button type="submit" fullWidth>
        {words.show}
      </Button>
      <Button variant="quiet" size="medium" onClick={onCancel}>
        {words.cancel}
      </Button>
    </form>
  )
}
