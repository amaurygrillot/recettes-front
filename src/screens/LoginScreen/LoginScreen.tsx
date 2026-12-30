import { useEffect, useState } from 'react'
import type { NextLoginStep } from '../../api/auth'
import { pendingLogin } from '../../app/pendingLogin'
import { AdministratorSetup } from './components/AdministratorSetup/AdministratorSetup'
import { CodeStep } from './components/CodeStep/CodeStep'
import { CredentialsStep } from './components/CredentialsStep/CredentialsStep'

/**
 * Logs in, then returns to the page that asked for it. A task of its own, with no tabs: the username and the
 * password, then, for the accounts that need it only, a code or the setup of the phone that gives it.
 */
export function LoginScreen() {
  // A login started elsewhere (a password change) is already past the password.
  const [next, setNext] = useState<NextLoginStep | undefined>(pendingLogin.peek)
  const [tooLate, setTooLate] = useState(false)

  useEffect(() => pendingLogin.forget, [])

  function restart(late: boolean): void {
    setNext(undefined)
    setTooLate(late)
  }
  const onTooLate = () => {
    restart(true)
  }
  const onLeave = () => {
    restart(false)
  }

  if (next === undefined) return <CredentialsStep tooLate={tooLate} onNextStep={setNext} />
  if (next.step === 'code-needed') {
    return (
      <CodeStep twoFactorToken={next.twoFactorToken} onTooLate={onTooLate} onRestart={onLeave} />
    )
  }
  return (
    <AdministratorSetup
      limitedToken={next.twoFactorToken}
      onTooLate={onTooLate}
      onLeave={onLeave}
    />
  )
}
