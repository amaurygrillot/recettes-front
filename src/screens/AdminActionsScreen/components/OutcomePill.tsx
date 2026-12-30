import type { AdminAction } from '../../../api/adminActions'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { strings } from '../strings'

export function OutcomePill({ outcome }: { outcome: AdminAction['outcome'] }) {
  return (
    <StatusPill tone={outcome === 'SUCCESS' ? 'on' : 'failed'}>
      {strings.outcomes[outcome]}
    </StatusPill>
  )
}
