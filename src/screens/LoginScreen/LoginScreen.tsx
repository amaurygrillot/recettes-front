import { useEffect, useState } from 'react'
import { forgetCodeLogin, pendingCodeLogin } from '../../app/pendingCodeLogin'
import { CodeStep } from './components/CodeStep/CodeStep'
import { CredentialsStep } from './components/CredentialsStep/CredentialsStep'

type Step =
  | { readonly name: 'credentials'; readonly tooLate: boolean }
  | { readonly name: 'code'; readonly twoFactorToken: string }

/** A login started elsewhere (a password change) is already at its second step. */
function firstStep(): Step {
  const twoFactorToken = pendingCodeLogin()
  return twoFactorToken === undefined
    ? { name: 'credentials', tooLate: false }
    : { name: 'code', twoFactorToken }
}

/**
 * Logs in, then returns to the page that asked for it. A task of its own, with no tabs: the username and the
 * password, then a code for the accounts that have a second factor, which are the only ones to see that step.
 */
export function LoginScreen() {
  const [step, setStep] = useState<Step>(firstStep)

  useEffect(() => forgetCodeLogin, [])

  if (step.name === 'code') {
    return (
      <CodeStep
        twoFactorToken={step.twoFactorToken}
        onTooLate={() => {
          setStep({ name: 'credentials', tooLate: true })
        }}
        onRestart={() => {
          setStep({ name: 'credentials', tooLate: false })
        }}
      />
    )
  }
  return (
    <CredentialsStep
      tooLate={step.tooLate}
      onCodeNeeded={(twoFactorToken) => {
        setStep({ name: 'code', twoFactorToken })
      }}
    />
  )
}
