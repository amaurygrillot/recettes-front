import { Link, Navigate } from 'react-router'
import { useTwoFactorStatus, type TwoFactorStatus } from '../../api/twoFactor'
import { CodeSheet } from '../../app/codeEntry/CodeSheet'
import { useCreateButtonMode } from '../../app/createButtonMode'
import { failureMessage } from '../../app/failureMessage'
import { paths } from '../../app/paths'
import { RecoveryCodes } from '../../app/twoFactorSetup/RecoveryCodes'
import { Button } from '../../components/Button/Button'
import { DashedNote } from '../../components/DashedNote/DashedNote'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { Icon } from '../../components/Icon/Icon'
import { LoadingRegion } from '../../components/LoadingRegion/LoadingRegion'
import { Skeleton } from '../../components/Skeleton/Skeleton'
import { StatusPill } from '../../components/StatusPill/StatusPill'
import { DESKTOP_QUERY } from '../../lib/breakpoints'
import { formatShortDate } from '../../lib/formatShortDate'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { ActionRow } from './components/ActionRow/ActionRow'
import { strings } from './strings'
import { useTwoFactorActions, type TwoFactorAction } from './useTwoFactorActions'

/** `/compte/double-authentification`: what a protected account can change, each change after a code. */
export function TwoFactorScreen() {
  const status = useTwoFactorStatus()
  // The page has its own buttons; the shell's « + » would only cover them.
  useCreateButtonMode('hidden')

  // Turned off (here, on another device, or by an administrator): there is nothing to manage.
  if (status.data?.active === false) return <Navigate to={paths.account} replace />

  return (
    <main className="mx-auto flex max-w-200 flex-col gap-4 pt-5 pb-8 tablet:pt-7">
      {status.data !== undefined && <Management status={status.data} />}
      {status.isPending && (
        <LoadingRegion label={strings.loading}>
          <Skeleton className="h-10 w-64 rounded-m" />
          <Skeleton className="mt-4 h-16 rounded-l" />
          <Skeleton className="mt-4 h-16 rounded-l" />
        </LoadingRegion>
      )}
      {status.data === undefined && status.error && (
        <>
          <h1 className="font-title text-page-title">{strings.title}</h1>
          <ErrorBanner message={failureMessage(status.error.failure)}>
            <Button variant="secondary" size="medium" onClick={() => void status.refetch()}>
              {strings.retry}
            </Button>
          </ErrorBanner>
        </>
      )}
    </main>
  )
}

function sheetWords(action: TwoFactorAction): { title: string; text: string; confirm: string } {
  if (action === 'off') return strings.off
  const words = strings[action]
  return { title: words.action, text: words.text, confirm: words.confirm }
}

function Management({ status }: { status: TwoFactorStatus }) {
  const actions = useTwoFactorActions()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const since = status.activatedAt === null ? undefined : formatShortDate(status.activatedAt)

  if (actions.newCodes !== undefined) {
    return (
      <div className="flex w-full max-w-form flex-col gap-4 self-center">
        <RecoveryCodes codes={actions.newCodes} onFinish={actions.putCodesAway} />
      </div>
    )
  }

  // The sheet keeps its words while it closes.
  const shown = actions.asked ?? 'newPhone'
  return (
    <>
      <Link
        to={paths.account}
        className="inline-flex min-h-14 items-center gap-1.5 self-start text-body font-bold text-ink-900 link-underline"
      >
        <Icon name="chevron-left" size={22} strokeWidth={2.6} />
        {strings.back}
      </Link>
      <div className="flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <h1 className="font-title text-page-title">{strings.title}</h1>
        <StatusPill tone="on">{strings.on}</StatusPill>
      </div>
      {since !== undefined && <p className="text-detail text-ink-700">{strings.since(since)}</p>}
      <ActionRow
        icon="refresh"
        label={strings.newPhone.action}
        hint={strings.newPhone.hint}
        onClick={() => {
          actions.ask('newPhone')
        }}
      />
      <ActionRow
        icon="lock"
        label={strings.newCodes.action}
        hint={strings.newCodes.left(status.recoveryCodesLeft)}
        onClick={() => {
          actions.ask('newCodes')
        }}
      />
      {status.mandatory ? (
        <DashedNote>{strings.mandatory}</DashedNote>
      ) : (
        <div>
          <Button
            variant="danger-outline"
            size="medium"
            fullWidth={!desktop}
            onClick={() => {
              actions.ask('off')
            }}
          >
            {strings.off.action}
          </Button>
        </div>
      )}
      <CodeSheet
        open={actions.asked !== undefined}
        {...sheetWords(shown)}
        variant={shown === 'off' ? 'danger-outline' : 'primary'}
        withRecovery
        pending={actions.isPending}
        onSubmit={(code, refuse) => {
          actions.confirm(shown, code, refuse)
        }}
        onClose={actions.cancel}
      />
    </>
  )
}
