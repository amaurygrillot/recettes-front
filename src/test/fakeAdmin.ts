import { http, HttpResponse } from 'msw'
import type { AdminAction } from '../api/adminActions'
import { API_BASE_URL } from '../api/apiConfig'
import type { Administrator, Member, MemberSummary } from '../api/members'
import type { Registration } from '../api/registrations'
import type {
  ComparedPeriod,
  DailyComparison,
  VisitCounting,
  VisitedRecipe,
} from '../api/statistics'
import { countDays, daysBefore, toParisDay } from '../lib/calendarDays'
import { sessionStore } from '../api/sessionStore'
import { fakeToken } from './fakeToken'

export const adminUrls = {
  session: `${API_BASE_URL}/admin/session`,
  registrations: `${API_BASE_URL}/admin/registrations`,
  approval: `${API_BASE_URL}/admin/registrations/:id/approval`,
  registration: `${API_BASE_URL}/admin/registrations/:id`,
  actions: `${API_BASE_URL}/admin/actions`,
  admins: `${API_BASE_URL}/admin/admins`,
  dashboard: `${API_BASE_URL}/admin/dashboard`,
  visits: `${API_BASE_URL}/admin/visits`,
  visitedRecipes: `${API_BASE_URL}/admin/visits/recipes`,
  recipeVisits: `${API_BASE_URL}/admin/visits/recipes/:id`,
  members: `${API_BASE_URL}/admin/members`,
  recipes: `${API_BASE_URL}/admin/recipes`,
  recipe: `${API_BASE_URL}/admin/recipes/:id`,
  hiding: `${API_BASE_URL}/admin/recipes/:id/hiding`,
  vocabularyUsage: `${API_BASE_URL}/admin/vocabulary/usage`,
  member: `${API_BASE_URL}/admin/members/:id`,
  adminRole: `${API_BASE_URL}/admin/members/:id/admin-role`,
  suspension: `${API_BASE_URL}/admin/members/:id/suspension`,
  codeReset: `${API_BASE_URL}/admin/members/:id/two-factor-reset`,
  memberLogout: `${API_BASE_URL}/admin/members/:id/logout-everywhere`,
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

export function memberSummary(
  username: string,
  changes: Partial<MemberSummary> = {},
): MemberSummary {
  return {
    id: username,
    username,
    admin: false,
    suspended: false,
    recipeCount: 14,
    listCount: 3,
    createdAt: '2026-12-03T10:00:00Z',
    lastLoginOn: null,
    ...changes,
  }
}

export function memberAccount(username: string, changes: Partial<Member> = {}): Member {
  return {
    ...memberSummary(username),
    email: `${username}@exemple.fr`,
    firstname: 'Odile',
    lastname: 'Martin',
    protectedAccount: false,
    twoFactorActive: false,
    approvedAt: '2026-12-03T10:00:00Z',
    ...changes,
  }
}

export function administrator(
  username: string,
  changes: Partial<Administrator> = {},
): Administrator {
  return {
    id: username,
    username,
    twoFactorActive: true,
    grantedAt: '2026-11-20T10:00:00Z',
    grantedById: ADMIN_ID,
    grantedByUsername: 'papi.lu',
    protectedAccount: false,
    ...changes,
  }
}

/** The period a request asks for, and the one before it, as the server answers them. */
export function comparedPeriodOf(request: Request): ComparedPeriod {
  const query = new URL(request.url).searchParams
  const to = query.get('to') ?? toParisDay(new Date())
  const from = query.get('from') ?? daysBefore(to, 29)
  return {
    from,
    to,
    previousFrom: daysBefore(from, countDays(from, to)),
    previousTo: daysBefore(from, 1),
  }
}

/** The same number every day of the period, and another every day of the one before. */
export function everyDay(
  { from, to }: ComparedPeriod,
  count: number,
  previous: number,
): DailyComparison {
  const days = countDays(from, to)
  return {
    count: count * days,
    previousCount: previous * days,
    daily: Array.from({ length: days }, () => count),
    previousDaily: Array.from({ length: days }, () => previous),
  }
}

export const COUNTED: VisitCounting = { enabled: true, since: '2020-01-01' }
export const NEVER_COUNTED: VisitCounting = { enabled: false }

export function visitedRecipe(title: string, changes: Partial<VisitedRecipe> = {}): VisitedRecipe {
  return {
    id: title,
    title,
    author: { id: 'a', username: 'odile74' },
    createdAt: '2021-11-04T10:00:00Z',
    visits: 96,
    previousVisits: 84,
    totalVisits: 212,
    ...changes,
  }
}
