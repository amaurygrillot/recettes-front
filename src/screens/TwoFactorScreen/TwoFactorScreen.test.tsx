import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { sessionStore } from '../../api/sessionStore'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import {
  PROTECTED,
  RECOVERY_CODES,
  SETUP,
  twoFactorStatusHandler,
  twoFactorUrls,
} from '../../test/fakeTwoFactor'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { startedSetup } from '../../app/twoFactorSetup/startedSetup'
import { TwoFactorScreen } from './TwoFactorScreen'

function renderManagement() {
  return renderRoutes(
    [
      {
        element: (
          <ToastsProvider>
            <Outlet />
          </ToastsProvider>
        ),
        children: [
          { path: '/compte', element: <p>Page Compte</p> },
          { path: '/compte/double-authentification', element: <TwoFactorScreen /> },
          {
            path: '/compte/double-authentification/mise-en-place',
            element: <p>Mise en place</p>,
          },
        ],
      },
    ],
    '/compte/double-authentification',
  )
}

async function open(action: string | RegExp, title: string, user = userEvent.setup()) {
  await user.click(await screen.findByRole('button', { name: action }))
  return { user, sheet: within(await screen.findByRole('dialog', { name: title })) }
}

const DISABLE = 'Désactiver la double authentification ?'

describe('TwoFactorScreen', () => {
  beforeEach(() => {
    expect(sessionStore.signIn(fakeToken({ username: 'odile74', userId: 'u-1' }))).toBe(true)
    server.use(twoFactorStatusHandler(PROTECTED))
  })

  it('says since when, and how many recovery codes are left', async () => {
    const { container } = renderManagement()

    expect(await screen.findByText('Depuis le 29 déc. 2026')).toBeVisible()
    expect(screen.getByRole('button', { name: /Refaire des codes de secours/ })).toHaveTextContent(
      'Il t’en reste 9 sur 10',
    )
    await expectNoAccessibilityViolations(container)
  })

  it('turns it off with a code, and says so on the account page', async () => {
    let sent: unknown
    server.use(
      http.post(twoFactorUrls.disable, async ({ request }) => {
        sent = await request.json()
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderManagement()
    const { user, sheet } = await open('Désactiver', DISABLE)

    expect(sheet.getByLabelText('Code de ton application')).toHaveFocus()
    await user.keyboard('482913')
    await user.click(sheet.getByRole('button', { name: 'Désactiver' }))

    expect(await screen.findByText('Double authentification désactivée.')).toBeVisible()
    expect(screen.getByText('Page Compte')).toBeVisible()
    expect(sent).toEqual({ code: '482913' })
  })

  it('takes a recovery code too', async () => {
    let sent: unknown
    server.use(
      http.post(twoFactorUrls.disable, async ({ request }) => {
        sent = await request.json()
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderManagement()
    const { user, sheet } = await open('Désactiver', DISABLE)

    await user.click(sheet.getByRole('button', { name: 'Utiliser un code de secours' }))
    await user.type(sheet.getByLabelText('Code de secours'), '7f3k-92mq')
    await user.click(sheet.getByRole('button', { name: 'Désactiver' }))

    await screen.findByText('Page Compte')
    expect(sent).toEqual({ code: '7f3k-92mq' })
  })

  it('changes nothing when the question is left, and starts from an empty field the next time', async () => {
    renderManagement()
    const { user, sheet } = await open('Désactiver', DISABLE)
    await user.keyboard('482')

    await user.click(sheet.getByRole('button', { name: 'Annuler' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const again = await open('Désactiver', DISABLE, user)
    expect(again.sheet.getByLabelText('Code de ton application')).toHaveValue('')
  })

  it('says a refused code in the question, which stays', async () => {
    server.use(
      http.post(twoFactorUrls.disable, () => typedProblemResponse(403, 'two-factor-code-invalid')),
    )
    renderManagement()
    const { user, sheet } = await open('Désactiver', DISABLE)

    await user.keyboard('111111')
    await user.click(sheet.getByRole('button', { name: 'Désactiver' }))

    expect(await sheet.findByText(/Ce code ne marche pas/)).toBeVisible()
    expect(sheet.getByLabelText('Code de ton application')).toHaveFocus()
  })

  it('says that it was already turned off elsewhere, and leaves the page', async () => {
    server.use(
      http.post(twoFactorUrls.disable, () => {
        server.use(twoFactorStatusHandler())
        return typedProblemResponse(409, 'two-factor-not-active')
      }),
    )
    renderManagement()
    const { user, sheet } = await open('Désactiver', DISABLE)

    await user.keyboard('482913')
    await user.click(sheet.getByRole('button', { name: 'Désactiver' }))

    expect(await screen.findByText('La double authentification est déjà désactivée.')).toBeVisible()
    expect(await screen.findByText('Page Compte')).toBeVisible()
  })

  it('shows ten new codes, and leaves them only once they are put away', async () => {
    server.use(
      http.post(twoFactorUrls.recoveryCodes, () => {
        server.use(twoFactorStatusHandler({ ...PROTECTED, recoveryCodesLeft: 10 }))
        return HttpResponse.json({ recoveryCodes: RECOVERY_CODES })
      }),
    )
    renderManagement()
    const { user, sheet } = await open(/Refaire des codes/, 'Refaire des codes de secours')

    await user.keyboard('482913')
    await user.click(sheet.getByRole('button', { name: 'Refaire mes codes' }))

    expect(await screen.findByText('q1wx-94gh')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))
    expect(await screen.findByText('Il t’en reste 10 sur 10')).toBeVisible()
  })

  it('sets a new phone up after a code of the current one', async () => {
    let sent: unknown
    server.use(
      http.post(twoFactorUrls.setup, async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json(SETUP)
      }),
    )
    renderManagement()
    const { user, sheet } = await open(/Changer de téléphone/, 'Changer de téléphone')

    await user.keyboard('482913')
    await user.click(sheet.getByRole('button', { name: 'Continuer' }))

    expect(await screen.findByText('Mise en place')).toBeVisible()
    expect(sent).toEqual({ code: '482913' })
    expect(startedSetup.peek()).toEqual({ setup: SETUP, purpose: 'new-phone' })
    startedSetup.forget()
  })

  it('tells an administrator why it cannot be turned off, in place of the button', async () => {
    server.use(twoFactorStatusHandler({ ...PROTECTED, mandatory: true }))
    renderManagement()

    expect(await screen.findByText(/Obligatoire tant que tu es admin/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Désactiver' })).not.toBeInTheDocument()
  })

  it('leads to the account page when there is nothing to manage', async () => {
    server.use(twoFactorStatusHandler())
    renderManagement()

    expect(await screen.findByText('Page Compte')).toBeVisible()
  })

  it('says the page could not be shown, and tries again on demand', async () => {
    server.use(http.get(twoFactorUrls.status, () => problemResponse(500)))
    renderManagement()
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    server.use(twoFactorStatusHandler(PROTECTED))

    await userEvent.click(retry)

    expect(await screen.findByText('Activée')).toBeVisible()
  })
})
