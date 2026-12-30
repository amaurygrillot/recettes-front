import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { paths } from '../../app/paths'
import { startedSetup } from '../../app/twoFactorSetup/startedSetup'
import { TwoFactorSetupFlow } from '../../app/twoFactorSetup/TwoFactorSetupFlow'
import { useToasts } from '../../app/useToasts'
import { strings } from './strings'

const PURPOSES = {
  activation: { home: paths.account, done: strings.activated, expired: strings.activationExpired },
  'new-phone': { home: paths.twoFactor, done: strings.phoneChanged, expired: strings.phoneExpired },
} as const

/**
 * The three steps of a member who protects their account or changes phones, on the whole screen. Reached from
 * the account pages only, once the password or a code was accepted: opened any other way, it leads back there.
 */
export function TwoFactorSetupScreen() {
  const [started] = useState(startedSetup.peek)
  const navigate = useNavigate()
  const toasts = useToasts()

  useEffect(() => startedSetup.forget, [])

  if (started === undefined) return <Navigate to={paths.account} replace />
  const { home, done, expired } = PURPOSES[started.purpose]

  return (
    <TwoFactorSetupFlow
      setup={started.setup}
      back={{ to: home, label: strings.back }}
      onDone={() => {
        toasts.success(done)
        void navigate(home, { replace: true })
      }}
      onExpired={() => {
        toasts.info(expired)
        void navigate(home, { replace: true })
      }}
    />
  )
}
