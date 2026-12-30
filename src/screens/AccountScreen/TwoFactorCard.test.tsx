import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { sessionStore } from '../../api/sessionStore'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { PROTECTED, SETUP, twoFactorStatusHandler, twoFactorUrls } from '../../test/fakeTwoFactor'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { startedSetup } from '../../app/twoFactorSetup/startedSetup'
import { AccountScreen } from './AccountScreen'

function renderAccount() {
  return renderRoutes(
    [
      {
        element: (
          <ToastsProvider>
            <Outlet />
          </ToastsProvider>
        ),
        children: [
          { path: '/compte', element: <AccountScreen /> },
          { path: '/compte/double-authentification/mise-en-place', element: <p>Mise en place</p> },
        ],
      },
    ],
    '/compte',
  )
}

async function givePassword(user = userEvent.setup()) {
  await user.click(await screen.findByRole('button', { name: 'Activer' }))
  const sheet = within(await screen.findByRole('dialog', { name: 'C’est bien toi ?' }))
  await user.type(sheet.getByLabelText('Mot de passe'), 'a-long-password')
  await user.click(sheet.getByRole('button', { name: 'Continuer' }))
  return { user, sheet }
}

describe('AccountScreen, the « Double authentification » card', () => {
  beforeEach(() => {
    expect(sessionStore.signIn(fakeToken({ username: 'odile74', userId: 'u-1' }))).toBe(true)
    server.use(twoFactorStatusHandler())
  })

  it('asks for the password, then hands the setup over to its own page', async () => {
    let sent: unknown
    server.use(
      http.post(twoFactorUrls.setup, async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json(SETUP)
      }),
    )
    const { container } = renderAccount()
    expect(await screen.findByText('Désactivée')).toBeVisible()
    await expectNoAccessibilityViolations(container)
    await givePassword()

    expect(await screen.findByText('Mise en place')).toBeVisible()
    expect(sent).toEqual({ currentPassword: 'a-long-password' })
    expect(startedSetup.peek()).toEqual({ setup: SETUP, purpose: 'activation' })
    startedSetup.forget()
  })

  it('says a wrong password on its field, and starts nothing', async () => {
    server.use(http.post(twoFactorUrls.setup, () => problemResponse(403)))
    renderAccount()
    const { sheet } = await givePassword()

    expect(await sheet.findByText('Ce mot de passe est incorrect.')).toBeVisible()
    expect(sheet.getByLabelText('Mot de passe')).toHaveFocus()
  })

  it('does not blame the password when it was activated elsewhere', async () => {
    server.use(
      http.post(twoFactorUrls.setup, () => {
        server.use(twoFactorStatusHandler(PROTECTED))
        return typedProblemResponse(403, 'two-factor-code-invalid')
      }),
    )
    renderAccount()
    await givePassword()

    expect(await screen.findByText('Ton compte est déjà protégé.')).toBeVisible()
    expect(screen.queryByText('Ce mot de passe est incorrect.')).not.toBeInTheDocument()
  })

  it('says when the server cannot protect accounts yet', async () => {
    server.use(
      http.post(twoFactorUrls.setup, () => typedProblemResponse(503, 'two-factor-unavailable')),
    )
    renderAccount()
    const { sheet } = await givePassword()

    expect(await sheet.findByRole('alert')).toHaveTextContent('n’est pas encore disponible')
  })

  it('says it is mandatory for an administrator', async () => {
    server.use(twoFactorStatusHandler({ ...PROTECTED, mandatory: true }))
    renderAccount()

    expect(await screen.findByText('Obligatoire pour un administrateur.')).toBeVisible()
  })

  it('tells that an administrator turned it off, and when', async () => {
    server.use(twoFactorStatusHandler({ resetByAdminAt: '2026-12-29T10:00:00Z' }))
    renderAccount()

    expect(
      await screen.findByText(
        'Un admin a remis à zéro ta double authentification le 29 déc. 2026.',
      ),
    ).toBeVisible()
  })

  it('says the status could not be read, and reads it again on demand', async () => {
    server.use(http.get(twoFactorUrls.status, () => problemResponse(500)))
    renderAccount()
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    server.use(twoFactorStatusHandler(PROTECTED))

    await userEvent.click(retry)

    expect(await screen.findByRole('link', { name: 'Gérer' })).toBeVisible()
  })
})
