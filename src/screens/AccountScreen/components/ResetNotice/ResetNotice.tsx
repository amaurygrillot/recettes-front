import { useTwoFactorStatus } from '../../../../api/twoFactor'
import { DashedNote } from '../../../../components/DashedNote/DashedNote'
import { formatShortDate } from '../../../../lib/formatShortDate'
import { strings } from '../../strings'

/** An administrator turned the second factor off for a member who had lost everything: said until another is set up. */
export function ResetNotice() {
  const resetAt = useTwoFactorStatus().data?.resetByAdminAt
  const date = typeof resetAt === 'string' ? formatShortDate(resetAt) : undefined
  if (date === undefined) return null
  return <DashedNote>{strings.twoFactor.resetByAdministrator(date)}</DashedNote>
}
