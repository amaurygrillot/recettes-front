import { useState } from 'react'
import { Button } from '../../../components/Button/Button'
import { CheckboxRow } from '../../../components/CheckboxRow/CheckboxRow'
import { DataCell, DataRow, DataTable } from '../../../components/DataTable/DataTable'
import { IconButton } from '../../../components/IconButton/IconButton'
import { StatusPill } from '../../../components/StatusPill/StatusPill'
import { strings } from '../strings'
import { fullNameOf, waitingTimeOf } from '../waitingTime'
import type { RegistrationListProps } from './registrationList'

const { columns, selection } = strings

const COLUMNS = [
  { label: columns.choice, hidden: true },
  { label: columns.member },
  { label: columns.email },
  { label: columns.signedUp },
  { label: columns.purged },
  { label: columns.actions },
]

/** The same on a desktop, where several accounts can be approved at once. Refusing stays one by one. */
export function RegistrationTable({ registrations, onApprove, onReject }: RegistrationListProps) {
  const [chosenIds, setChosenIds] = useState<ReadonlySet<string>>(new Set())
  // Some may have left the list since they were ticked.
  const chosen = registrations.filter(({ id }) => chosenIds.has(id))

  function toggle(id: string): void {
    const next = new Set(chosenIds)
    if (!next.delete(id)) next.add(id)
    setChosenIds(next)
  }

  return (
    <>
      <div className="flex min-h-14 items-center justify-between gap-4">
        <p role="status" className="text-body font-bold">
          {chosen.length > 0 && selection.count(chosen.length)}
        </p>
        {chosen.length > 0 && (
          <Button
            icon="check"
            size="medium"
            onClick={() => {
              onApprove(chosen)
            }}
          >
            {selection.approve}
          </Button>
        )}
      </div>
      <DataTable label={strings.title} columns={COLUMNS}>
        {registrations.map((registration) => {
          const { id, username, email } = registration
          const { daysAgo, daysLeft, urgent } = waitingTimeOf(registration)
          return (
            <DataRow key={id} selected={chosenIds.has(id)}>
              <DataCell>
                <CheckboxRow
                  label={selection.choose(username)}
                  labelHidden
                  checked={chosenIds.has(id)}
                  onChange={() => {
                    toggle(id)
                  }}
                />
              </DataCell>
              <DataCell>
                <b className="block wrap-anywhere">{username}</b>
                <span className="text-detail text-ink-700">{fullNameOf(registration)}</span>
              </DataCell>
              <DataCell>
                <span className="wrap-anywhere">{email}</span>
              </DataCell>
              <DataCell>{strings.signedUp(daysAgo)}</DataCell>
              <DataCell>
                <StatusPill tone={urgent ? 'urgent' : 'waiting'}>
                  {strings.purged(daysLeft)}
                </StatusPill>
              </DataCell>
              <DataCell>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="medium"
                    aria-label={strings.approveName(username)}
                    onClick={() => {
                      onApprove([registration])
                    }}
                  >
                    {strings.approve}
                  </Button>
                  <IconButton
                    icon="close"
                    label={strings.rejectName(username)}
                    onClick={() => {
                      onReject(registration)
                    }}
                  />
                </div>
              </DataCell>
            </DataRow>
          )
        })}
      </DataTable>
    </>
  )
}
