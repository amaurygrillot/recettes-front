import { useTwoFactorStatus, type TwoFactorStatus } from '../../../../api/twoFactor'
import { failureMessage } from '../../../../app/failureMessage'
import { paths } from '../../../../app/paths'
import { BottomSheet } from '../../../../components/BottomSheet/BottomSheet'
import { Button } from '../../../../components/Button/Button'
import { ErrorBanner } from '../../../../components/ErrorBanner/ErrorBanner'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { LoadingRegion } from '../../../../components/LoadingRegion/LoadingRegion'
import { PasswordField } from '../../../../components/PasswordField/PasswordField'
import { Skeleton } from '../../../../components/Skeleton/Skeleton'
import { StatusPill } from '../../../../components/StatusPill/StatusPill'
import { SubmitButton } from '../../../../components/SubmitButton/SubmitButton'
import { strings } from '../../strings'
import { useTwoFactorActivation } from '../../useTwoFactorActivation'
import { AccountCard } from '../AccountCard/AccountCard'

export interface TwoFactorCardProps {
  /** On a desktop the button is as wide as its words. */
  wide: boolean
}

const { twoFactor } = strings

/** « Double authentification »: whether the account asks for a code, and the way to turn it on or to manage it. */
export function TwoFactorCard({ wide }: TwoFactorCardProps) {
  const status = useTwoFactorStatus()

  return (
    <AccountCard id="double-authentification" title={twoFactor.title} unsaved={false}>
      {status.data !== undefined && <CardContent status={status.data} wide={wide} />}
      {status.isPending && (
        <LoadingRegion label={twoFactor.loading}>
          <Skeleton className="h-8 w-32 rounded-pill" />
          <Skeleton className="mt-3 h-14 rounded-m" />
        </LoadingRegion>
      )}
      {status.data === undefined && status.error && (
        <ErrorBanner message={failureMessage(status.error.failure)}>
          <Button variant="secondary" size="medium" onClick={() => void status.refetch()}>
            {twoFactor.retry}
          </Button>
        </ErrorBanner>
      )}
    </AccountCard>
  )
}

function CardContent({ status, wide }: { status: TwoFactorStatus; wide: boolean }) {
  if (!status.active) return <Activation wide={wide} />
  return (
    <>
      <StatusPill tone="on">{twoFactor.on}</StatusPill>
      <p className="text-body text-ink-800">
        {status.mandatory ? twoFactor.mandatoryText : twoFactor.onText}
      </p>
      <div>
        <LinkButton
          to={paths.twoFactor}
          variant="secondary"
          size="medium"
          icon="shield"
          fullWidth={!wide}
        >
          {twoFactor.manage}
        </LinkButton>
      </div>
    </>
  )
}

function Activation({ wide }: { wide: boolean }) {
  const activation = useTwoFactorActivation()
  const { proof } = twoFactor

  return (
    <>
      <StatusPill tone="off">{twoFactor.off}</StatusPill>
      <p className="text-body text-ink-800">{twoFactor.offText}</p>
      <div>
        <Button
          variant="secondary"
          size="medium"
          icon="shield"
          fullWidth={!wide}
          onClick={activation.ask}
        >
          {twoFactor.activate}
        </Button>
      </div>
      <BottomSheet
        open={activation.asking}
        title={proof.title}
        locked={activation.isPending}
        onOpenChange={(open) => {
          if (!open && !activation.isPending) activation.cancel()
        }}
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => void activation.submit(event)}
        >
          <p className="text-body text-ink-900">{proof.text}</p>
          {activation.failureText && <ErrorBanner message={activation.failureText} />}
          <PasswordField
            label={proof.password}
            autoComplete="current-password"
            readOnly={activation.isPending}
            error={activation.error}
            {...activation.register('currentPassword')}
          />
          <SubmitButton
            pending={activation.isPending}
            label={proof.submit}
            pendingLabel={proof.submitting}
          />
          <Button
            variant="quiet"
            size="medium"
            fullWidth
            disabled={activation.isPending}
            onClick={activation.cancel}
          >
            {proof.cancel}
          </Button>
        </form>
      </BottomSheet>
    </>
  )
}
