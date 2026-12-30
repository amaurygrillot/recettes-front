import { ProgressBar } from '../ProgressBar/ProgressBar'
import { strings } from './strings'

export interface StepProgressProps {
  step: number
  total: number
}

/** « Étape 2 sur 2 » over its bar, on top of a task made of a few screens. */
export function StepProgress({ step, total }: StepProgressProps) {
  const label = strings.step(step, total)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-detail text-ink-700">{label}</p>
      {/* The words above already say it. */}
      <div aria-hidden="true">
        <ProgressBar label={label} value={(step / total) * 100} size="thin" />
      </div>
    </div>
  )
}
