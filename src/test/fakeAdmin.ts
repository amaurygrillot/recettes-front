import { http, HttpResponse } from 'msw'
import type { AdminAction } from '../api/adminActions'
import { API_BASE_URL } from '../api/apiConfig'
import type { Registration } from '../api/registrations'
import { sessionStore } from '../api/sessionStore'
import { fakeToken } from './fakeToken'

export const adminUrls = {
  session: `${API_BASE_URL}/admin/session`,
  registrations: `${API_BASE_URL}/admin/registrations`,
  approval: `${API_BASE_URL}/admin/registrations/:id/approval`,
  registration: `${API_BASE_URL}/admin/registrations/:id`,
  actions: `${API_BASE_URL}/admin/actions`,
  admins: `${API_BASE_URL}/admin/admins`,
}

export const ADMIN_ID = 'admin-1'

export function signInAsAdmin(): void {
  sessionStore.signIn(
    fakeToken({ username: 'papi.lu', userId: ADMIN_ID, roles: ['USER', 'ADMIN'] }),
  )
}

const DAY_MS = 86_400_000
export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString()

/** An account at the door: signed up nine days ago, unless told otherwise. */
export function registration(username: string, changes: Partial<Registration> = {}): Registration {
  return {
    id: username,
    username,
    email: `${username}@exemple.fr`,
    firstname: null,
    lastname: null,
    createdAt: daysFromNow(-9),
    purgedAt: daysFromNow(21),
    ...changes,
  }
}

export function registrationsHandler(registrations: readonly Registration[] = []) {
  return http.get(adminUrls.registrations, () => HttpResponse.json(registrations))
}

export function adminAction(changes: Partial<AdminAction> = {}): AdminAction {
  return {
    id: 'action-1',
    occurredAt: new Date().toISOString(),
    type: 'RECIPE_HIDDEN',
    outcome: 'SUCCESS',
    actorId: ADMIN_ID,
    actorUsername: 'papi.lu',
    targetType: 'RECIPE',
    targetId: 'recipe-1',
    targetLabel: 'Soupe de panais',
    ...changes,
  }
}
