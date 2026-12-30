import { http, HttpResponse } from 'msw'
import { API_BASE_URL } from '../api/apiConfig'
import type { TwoFactorSetup, TwoFactorStatus } from '../api/twoFactor'

const statusUrl = `${API_BASE_URL}/users/two-factor`

export const twoFactorUrls = {
  status: statusUrl,
  setup: `${statusUrl}/setup`,
  verification: `${statusUrl}/setup/verification`,
  completion: `${statusUrl}/setup/completion`,
  recoveryCodes: `${statusUrl}/recovery-codes`,
  disable: `${statusUrl}/disable`,
}

/** An account that asks for a password only, unless told otherwise. */
export function twoFactorStatus(changes: Partial<TwoFactorStatus> = {}): TwoFactorStatus {
  return {
    active: false,
    activatedAt: null,
    recoveryCodesLeft: 0,
    mandatory: false,
    resetByAdminAt: null,
    ...changes,
  }
}

export const PROTECTED: Partial<TwoFactorStatus> = {
  active: true,
  activatedAt: '2026-12-29T10:00:00Z',
  recoveryCodesLeft: 9,
}

export function twoFactorStatusHandler(changes?: Partial<TwoFactorStatus>) {
  return http.get(statusUrl, () => HttpResponse.json(twoFactorStatus(changes)))
}

export const SETUP: TwoFactorSetup = {
  secret: 'MJ7T4QKDX2LP9RVBMJ7T4QKDX2LP9RVB',
  otpauthUri: 'otpauth://totp/Mijotine:odile74?secret=MJ7T4QKDX2LP9RVBMJ7T4QKDX2LP9RVB',
  setupToken: 'setup-one',
}

export const RECOVERY_CODES = [
  '7f3k-92mq',
  'b8xd-41hw',
  '3pzr-66tn',
  'k2vm-85cj',
  '9dqs-13xf',
  'w5hn-70bp',
  '6tcg-28yk',
  'm4jr-59zd',
  '8yfb-37vs',
  'q1wx-94gh',
]
