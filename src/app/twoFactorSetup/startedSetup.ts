import type { TwoFactorSetup } from '../../api/twoFactor'
import { createHandoff } from '../../lib/handoff'

/** A setup the member has just proved they may do, for the full-screen page that goes on with it. */
export interface StartedSetup {
  readonly setup: TwoFactorSetup
  /** `activation`: the account had no second factor. `new-phone`: this phone replaces another. */
  readonly purpose: 'activation' | 'new-phone'
}

/** It holds the secret of the phone, hence a handoff in memory: a reload starts again from the account page. */
export const startedSetup = createHandoff<StartedSetup>()
