import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { pendingLogin } from '../../app/pendingLogin'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { LoginScreen } from './LoginScreen'

const loginUrl = `${API_BASE_URL}/auth/login`
const codeUrl = `${API_BASE_URL}/auth/login/code`
const statusUrl = `${API_BASE_URL}/users/two-factor`

function renderLogin(path: Parameters<typeof renderRoutes>[1] = '/connexion?retour=%2Fcompte') {
  return renderRoutes(
    [
      {
        // One provider for both pages, as in the app: a notification outlives the login screen.
        element: (
          <ToastsProvider>
            <Outlet />
          </ToastsProvider>
        ),
        children: [
          { path: '/connexion', element: <LoginScreen /> },
          { path: '/compte', element: <p>Page Compte</p> },
        ],
      },
    ],
    path,
  )
}

const code = () => screen.getByLabelText('Code de ton application')
const recoveryCode = () => screen.getByLabelText('Code de secours')
const submit = () => screen.getByRole('button', { name: 'Valider' })

async function typePassword(user = userEvent.setup()) {
  await user.type(screen.getByLabelText("Nom d'utilisateur"), 'odile74')
  await user.type(screen.getByLabelText('Mot de passe'), 'a-long-password')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  await screen.findByRole('heading', { level: 1, name: 'Ton code d’authentification' })
  return user
}

describe('LoginScreen, for an account with a second factor', () => {
  beforeEach(() => {
    server.use(
      http.post(loginUrl, () =>
        typedProblemResponse(403, 'two-factor-required', { twoFactorToken: 'step-one' }),
      ),
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('asks for the code after the password, ready to be typed, and only then opens the session', async () => {
    let sent: unknown
    server.use(
      http.post(codeUrl, async ({ request }) => {
        sent = await request.json()
        return HttpResponse.text(fakeToken({ username: 'odile74' }))
      }),
    )
    const { container } = renderLogin()
    const user = await typePassword()

    expect(screen.getByText('Étape 2 sur 2')).toBeVisible()
    expect(code()).toHaveFocus()
    expect(submit()).toBeDisabled()
    expect(sessionStore.getSnapshot()).toEqual({ status: 'visitor' })
    await expectNoAccessibilityViolations(container)
    await user.paste('482 913')
    await user.click(submit())

    expect(await screen.findByText('Page Compte')).toBeVisible()
    expect(sent).toEqual({ twoFactorToken: 'step-one', code: '482913' })
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member', username: 'odile74' })
  })

  it('does not send a whole code by itself', async () => {
    const sent = vi.fn()
    server.use(
      http.post(codeUrl, () => {
        sent()
        return HttpResponse.text(fakeToken())
      }),
    )
    renderLogin()
    const user = await typePassword()

    await user.keyboard('482913')

    expect(submit()).toBeEnabled()
    expect(sent).not.toHaveBeenCalled()
  })

  it('says a refused code on its field, keeps it, and takes another one', async () => {
    server.use(http.post(codeUrl, () => typedProblemResponse(401, 'two-factor-code-invalid')))
    renderLogin()
    const user = await typePassword()

    await user.keyboard('482913{Enter}')

    await waitFor(() => {
      expect(code()).toHaveAccessibleDescription(/Ce code ne marche pas, ou il a déjà servi/)
    })
    expect(code()).toHaveValue('482913')
    server.use(http.post(codeUrl, () => HttpResponse.text(fakeToken())))
    await user.type(code(), '507112{Enter}')

    expect(await screen.findByText('Page Compte')).toBeVisible()
  })

  it('says how long to wait after too many tries, in its button too', async () => {
    server.use(http.post(codeUrl, () => problemResponse(429, 'Too many', { 'Retry-After': '278' })))
    renderLogin()
    const user = await typePassword()

    await user.keyboard('482913{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Trop d’essais. Réessaie dans 5 minutes.',
    )
    expect(screen.getByRole('button', { name: /^Valider dans 4 min 3\d s$/ })).toBeDisabled()
    expect(code()).toBeDisabled()
  })

  it('goes back to the password when the code came too late', async () => {
    server.use(http.post(codeUrl, () => typedProblemResponse(401, 'two-factor-login-expired')))
    renderLogin()
    const user = await typePassword()

    await user.keyboard('482913{Enter}')

    expect(
      await screen.findByText('Ça a pris trop longtemps. Tape de nouveau ton mot de passe.'),
    ).toBeVisible()
    expect(screen.getByLabelText('Mot de passe')).toHaveValue('')
  })

  it('says a connection that failed above the field, and keeps the code', async () => {
    server.use(http.post(codeUrl, () => HttpResponse.error()))
    renderLogin()
    const user = await typePassword()

    await user.keyboard('482913{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de joindre le serveur.')
    expect(code()).toHaveValue('482913')
    expect(submit()).toBeEnabled()
  })

  describe('with a recovery code', () => {
    async function openRecovery() {
      renderLogin()
      const user = await typePassword()
      await user.click(screen.getByRole('button', { name: 'Utiliser un code de secours' }))
      return user
    }

    it('logs in with it, then says how many are left', async () => {
      let sent: unknown
      server.use(
        http.post(codeUrl, async ({ request }) => {
          sent = await request.json()
          return HttpResponse.text(fakeToken())
        }),
        http.get(statusUrl, () =>
          HttpResponse.json({
            active: true,
            activatedAt: '2026-12-29T10:00:00Z',
            recoveryCodesLeft: 9,
            mandatory: false,
            resetByAdminAt: null,
          }),
        ),
      )
      const user = await openRecovery()

      expect(screen.getByRole('heading', { level: 1, name: 'Un code de secours' })).toBeVisible()
      expect(recoveryCode()).toHaveFocus()
      await user.keyboard('7f3k-92mq{Enter}')

      await waitFor(() => {
        expect(sent).toEqual({ twoFactorToken: 'step-one', code: '7f3k-92mq' })
      })
      expect(await screen.findByText('Page Compte')).toBeVisible()
      expect(await screen.findByText('Il te reste 9 codes de secours.')).toBeVisible()
    })

    it('says a refused one in its own words', async () => {
      server.use(http.post(codeUrl, () => typedProblemResponse(401, 'two-factor-code-invalid')))
      const user = await openRecovery()

      await user.keyboard('7f3k-92mq{Enter}')

      await waitFor(() => {
        expect(recoveryCode()).toHaveAccessibleDescription(
          'Ce code de secours ne marche pas, ou il a déjà servi.',
        )
      })
    })

    it('goes back to the code of the application', async () => {
      const user = await openRecovery()

      await user.click(screen.getByRole('button', { name: 'Revenir au code de l’application' }))

      expect(code()).toHaveFocus()
    })

    it('says who can help when everything is lost, then leads back to the login', async () => {
      const user = await openRecovery()

      await user.click(screen.getByRole('button', { name: 'J’ai tout perdu' }))

      expect(screen.getByRole('heading', { level: 1, name: 'Plus aucun code ?' })).toHaveFocus()
      expect(screen.getByText(/Demande à un admin de remettre à zéro/)).toBeVisible()
      await user.click(screen.getByRole('button', { name: 'Revenir à la connexion' }))

      expect(screen.getByLabelText("Nom d'utilisateur")).toBeVisible()
    })
  })

  it('starts at the code after a password change, says why, and forgets it once left', () => {
    pendingLogin.leave({ step: 'code-needed', twoFactorToken: 'step-one' })
    const { unmount } = renderLogin({
      pathname: '/connexion',
      state: { loginNotice: 'password-changed' },
    })

    expect(
      screen.getByText('Ton mot de passe a changé. Tape un code pour te reconnecter.'),
    ).toBeVisible()
    expect(code()).toHaveFocus()
    unmount()
    renderLogin()

    expect(screen.getByLabelText("Nom d'utilisateur")).toBeVisible()
  })
})
