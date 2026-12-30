import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { ApiFailure } from '../../../../api/failure'
import { useStartTwoFactorSetup } from '../../../../api/twoFactor'
import { failureMessage } from '../../../../app/failureMessage'
import { paths, returnPathFrom } from '../../../../app/paths'
import { TwoFactorSetupFlow } from '../../../../app/twoFactorSetup/TwoFactorSetupFlow'
import { AuthFrame } from '../../../../components/AuthFrame/AuthFrame'
import { Button } from '../../../../components/Button/Button'
import { ErrorBanner } from '../../../../components/ErrorBanner/ErrorBanner'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { logger } from '../../../../lib/logger'
import { useFocusOnMount } from '../../../../lib/useFocusOnMount'
import { strings } from '../../strings'

const { administrator, protected: done } = strings

export interface AdministratorSetupProps {
  /** What the password opened: this setup, and nothing else. */
  limitedToken: string
  /** Too long since the password: it has to be typed again. */
  onTooLate: () => void
  /** Leaves without setting anything up; the same screen waits at the next login. */
  onLeave: () => void
}

/** An administrator's account does not open before it is protected: there is no « later » here. */
export function AdministratorSetup({ limitedToken, onTooLate, onLeave }: AdministratorSetupProps) {
  const start = useStartTwoFactorSetup(limitedToken)
  const [isDone, setIsDone] = useState(false)

  function onStartRefused(failure: ApiFailure): void {
    logger.warn('The setup of the second factor could not start', { failure: failure.kind })
    if (failure.kind === 'unauthorized') onTooLate()
  }

  if (isDone) return <AccountProtected />
  if (start.data !== undefined) {
    return (
      <TwoFactorSetupFlow
        setup={start.data}
        limitedToken={limitedToken}
        onDone={() => {
          setIsDone(true)
        }}
        onExpired={onTooLate}
      />
    )
  }
  return (
    <AuthFrame layout="form">
      <h1 className="font-title text-page-title">{administrator.title}</h1>
      <p className="text-body text-ink-900">{administrator.intro}</p>
      <dl className="flex gap-3 border-t border-paper-300 pt-3 text-detail">
        <dt className="w-24 shrink-0 text-ink-700">{administrator.needed}</dt>
        <dd className="min-w-0 text-ink-900">{administrator.application}</dd>
      </dl>
      {start.error && <ErrorBanner message={failureMessage(start.error.failure)} />}
      <Button
        fullWidth
        busy={start.isPending}
        onClick={() => {
          logger.info('An administrator sets up their second factor')
          // The limited token is the proof: neither a password nor a code is asked again.
          start.mutate(
            {},
            {
              onError: ({ failure }) => {
                onStartRefused(failure)
              },
            },
          )
        }}
      >
        {start.isPending ? administrator.starting : administrator.start}
      </Button>
      <Button variant="quiet" size="medium" fullWidth disabled={start.isPending} onClick={onLeave}>
        {administrator.leave}
      </Button>
    </AuthFrame>
  )
}

function AccountProtected() {
  // The page that asked for the login, or the home page.
  const [search] = useSearchParams()
  const destination = returnPathFrom(search)
  const titleRef = useFocusOnMount<HTMLHeadingElement>()
  return (
    <AuthFrame layout="form">
      <h1 ref={titleRef} tabIndex={-1} className="font-title text-page-title outline-none">
        {done.title}
      </h1>
      <p className="text-body text-ink-900">{done.text}</p>
      <LinkButton to={paths.admin} fullWidth>
        {done.openAdministration}
      </LinkButton>
      <LinkButton to={destination} variant="secondary" fullWidth>
        {destination === paths.home ? done.home : done.goBack}
      </LinkButton>
    </AuthFrame>
  )
}
