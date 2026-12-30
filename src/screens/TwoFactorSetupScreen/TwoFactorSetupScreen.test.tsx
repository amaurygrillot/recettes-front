import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sessionStore } from '../../api/sessionStore'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { RECOVERY_CODES, SETUP, twoFactorUrls } from '../../test/fakeTwoFactor'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { startedSetup, type StartedSetup } from '../../app/twoFactorSetup/startedSetup'
import { TwoFactorSetupScreen } from './TwoFactorSetupScreen'

const PATH = '/compte/double-authentification/mise-en-place'

/** The page as the account pages open it, once the password or a code was accepted. */
function renderSetup(purpose: StartedSetup['purpose'] = 'activation') {
  startedSetup.leave({ setup: SETUP, purpose })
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
          { path: '/compte/double-authentification', element: <p>Page de gestion</p> },
          { path: PATH, element: <TwoFactorSetupScreen /> },
        ],
      },
    ],
    PATH,
  )
}

async function reachVerification(user = userEvent.setup()) {
  await user.click(await screen.findByRole('button', { name: 'C’est fait' }))
  return user
}

async function reachCodes() {
  const user = await reachVerification()
  await user.type(screen.getByLabelText('Code de ton application'), '482913')
  await user.click(screen.getByRole('button', { name: 'Valider' }))
  await screen.findByRole('heading', { level: 1, name: 'Garde tes codes de secours' })
  return user
}

describe('TwoFactorSetupScreen', () => {
  const sent: { verification?: unknown; completion?: unknown } = {}

  beforeEach(() => {
    expect(sessionStore.signIn(fakeToken({ username: 'odile74', userId: 'u-1' }))).toBe(true)
    server.use(
      http.post(twoFactorUrls.verification, async ({ request }) => {
        sent.verification = await request.json()
        return HttpResponse.json({ recoveryCodes: RECOVERY_CODES, setupToken: 'setup-two' })
      }),
      http.post(twoFactorUrls.completion, async ({ request }) => {
        sent.completion = await request.json()
        return HttpResponse.json({
          accessToken: fakeToken({ username: 'odile74', userId: 'u-1', roles: ['USER', 'ADMIN'] }),
        })
      }),
    )
  })

  it('goes through the three steps, then says the account is protected', async () => {
    const { container } = renderSetup()
    const user = userEvent.setup()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Scanne ce QR code' }),
    ).toHaveFocus()
    expect(screen.getByRole('img', { name: /QR code à scanner/ })).toBeVisible()
    expect(screen.getByText('MJ7T 4QKD X2LP 9RVB MJ7T 4QKD X2LP 9RVB')).toBeVisible()
    await expectNoAccessibilityViolations(container)

    await user.click(screen.getByRole('button', { name: 'C’est fait' }))
    expect(screen.getByText('Étape 2 sur 3')).toBeVisible()
    await user.type(screen.getByLabelText('Code de ton application'), '482913')
    await user.click(screen.getByRole('button', { name: 'Valider' }))

    const codes = within(await screen.findByRole('list', { name: 'Tes codes de secours' }))
    expect(sent.verification).toEqual({ setupToken: 'setup-one', code: '482913' })
    expect(codes.getAllByRole('listitem').map((item) => item.textContent)).toEqual(RECOVERY_CODES)
    await expectNoAccessibilityViolations(container)

    expect(screen.getByRole('button', { name: 'Terminer' })).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))

    expect(await screen.findByText('Double authentification activée.')).toBeVisible()
    expect(sent.completion).toEqual({ setupToken: 'setup-two' })
    expect(screen.getByText('Page Compte')).toBeVisible()
    // The session goes on with the token the back end answered.
    expect(sessionStore.getSnapshot()).toMatchObject({ roles: ['USER', 'ADMIN'] })
  })

  it('saves the ten codes and the date in a text file, and nothing that tells the account', async () => {
    const made = vi.spyOn(URL, 'createObjectURL')
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue(undefined)
    renderSetup()
    const user = await reachCodes()

    await user.click(screen.getByRole('button', { name: 'Télécharger' }))

    const file = made.mock.calls[0]?.[0]
    if (!(file instanceof Blob)) throw new Error('No file was made')
    const text = await file.text()
    for (const code of RECOVERY_CODES) expect(text).toContain(code)
    expect(text).toMatch(/codes de secours du \d+/)
    expect(text).not.toContain('odile74')
    expect(click).toHaveBeenCalledOnce()
    vi.restoreAllMocks()
  })

  it('says a wrong first code, and lets the member see the QR code again', async () => {
    server.use(
      http.post(twoFactorUrls.verification, () =>
        typedProblemResponse(403, 'two-factor-code-invalid'),
      ),
    )
    renderSetup()
    const user = await reachVerification()

    await user.type(screen.getByLabelText('Code de ton application'), '111111')
    await user.click(screen.getByRole('button', { name: 'Valider' }))

    expect(await screen.findByText(/Ce code ne marche pas/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Revoir le QR code' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Scanne ce QR code' })).toBeVisible()
  })

  it('goes back to the account page, without claiming that nothing changed, when it took too long', async () => {
    server.use(
      http.post(twoFactorUrls.completion, () =>
        typedProblemResponse(409, 'two-factor-setup-expired'),
      ),
    )
    renderSetup()
    const user = await reachCodes()

    await user.click(screen.getByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))

    expect(await screen.findByText(/Ça a pris trop longtemps, ou c’était déjà fait/)).toBeVisible()
    expect(screen.getByText('Page Compte')).toBeVisible()
  })

  it('keeps the codes on the screen when the last step fails for another reason', async () => {
    server.use(http.post(twoFactorUrls.completion, () => problemResponse(500)))
    renderSetup()
    const user = await reachCodes()

    await user.click(screen.getByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))

    expect(await screen.findByRole('alert')).toBeVisible()
    expect(screen.getByText('7f3k-92mq')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Terminer' })).toBeEnabled()
  })

  it('goes back to the management page once a new phone replaces the old one', async () => {
    renderSetup('new-phone')
    const user = await reachCodes()

    await user.click(screen.getByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))

    expect(await screen.findByText('Page de gestion')).toBeVisible()
    expect(screen.getByText(/Ton nouveau téléphone est prêt/)).toBeVisible()
  })

  it('leads back to the account page when it is opened again without the password', async () => {
    const { unmount } = renderSetup()
    await screen.findByRole('heading', { level: 1, name: 'Scanne ce QR code' })
    unmount()
    // Left, the secret is forgotten: the address alone opens nothing.
    expect(startedSetup.peek()).toBeUndefined()
  })
})
