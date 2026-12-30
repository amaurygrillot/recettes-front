import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { RECOVERY_CODES, SETUP, twoFactorUrls } from '../../test/fakeTwoFactor'
import { typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { LoginScreen } from './LoginScreen'

const LIMITED = 'Bearer only-for-the-setup'

async function logIn(path = '/connexion') {
  const rendered = renderRoutes(
    [
      {
        path: '/connexion',
        element: (
          <ToastsProvider>
            <LoginScreen />
          </ToastsProvider>
        ),
      },
      { path: '/', element: <p>Page d’accueil</p> },
      { path: '/mes-listes', element: <p>Mes listes</p> },
    ],
    path,
  )
  const user = userEvent.setup()
  await user.type(screen.getByLabelText("Nom d'utilisateur"), 'odile74')
  await user.type(screen.getByLabelText('Mot de passe'), 'a-long-password')
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
  await screen.findByRole('heading', { level: 1, name: 'Te voilà admin !' })
  return { user, ...rendered }
}

describe('LoginScreen, for an administrator who has to protect their account', () => {
  let tokens: (string | null)[]

  beforeEach(() => {
    tokens = []
    const seen = (request: Request) => tokens.push(request.headers.get('Authorization'))
    server.use(
      http.post(`${API_BASE_URL}/auth/login`, () =>
        typedProblemResponse(403, 'two-factor-setup-required', {
          twoFactorToken: 'only-for-the-setup',
        }),
      ),
      http.post(twoFactorUrls.setup, ({ request }) => {
        seen(request)
        return HttpResponse.json(SETUP)
      }),
      http.post(twoFactorUrls.verification, ({ request }) => {
        seen(request)
        return HttpResponse.json({ recoveryCodes: RECOVERY_CODES, setupToken: 'setup-two' })
      }),
      http.post(twoFactorUrls.completion, ({ request }) => {
        seen(request)
        return HttpResponse.json({
          accessToken: fakeToken({ username: 'odile74', roles: ['USER', 'ADMIN'] }),
        })
      }),
    )
  })

  it('opens the session only once the phone is set up, with the token of the login until then', async () => {
    const { user, container } = await logIn()
    await expectNoAccessibilityViolations(container)

    await user.click(screen.getByRole('button', { name: 'Mettre en place mon code' }))
    await user.click(await screen.findByRole('button', { name: 'C’est fait' }))
    await user.type(screen.getByLabelText('Code de ton application'), '482913')
    await user.click(screen.getByRole('button', { name: 'Valider' }))
    await user.click(await screen.findByRole('checkbox', { name: 'Je les ai rangés' }))
    expect(sessionStore.getSnapshot()).toEqual({ status: 'visitor' })
    await user.click(screen.getByRole('button', { name: 'Terminer' }))

    expect(await screen.findByRole('heading', { name: 'Ton compte est protégé' })).toHaveFocus()
    expect(tokens).toEqual([LIMITED, LIMITED, LIMITED])
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member', roles: ['USER', 'ADMIN'] })
    expect(screen.getByRole('link', { name: 'Ouvrir l’espace admin' })).toHaveAttribute(
      'href',
      '/admin',
    )
    await user.click(screen.getByRole('link', { name: 'Aller à l’accueil' }))
    expect(await screen.findByText('Page d’accueil')).toBeVisible()
  })

  it('goes back to the page that asked for the login', async () => {
    const { user } = await logIn('/connexion?retour=%2Fmes-listes')

    await user.click(screen.getByRole('button', { name: 'Mettre en place mon code' }))
    await user.click(await screen.findByRole('button', { name: 'C’est fait' }))
    await user.type(screen.getByLabelText('Code de ton application'), '482913')
    await user.click(screen.getByRole('button', { name: 'Valider' }))
    await user.click(await screen.findByRole('checkbox', { name: 'Je les ai rangés' }))
    await user.click(screen.getByRole('button', { name: 'Terminer' }))
    await user.click(await screen.findByRole('link', { name: 'Reprendre où tu en étais' }))

    expect(await screen.findByText('Mes listes')).toBeVisible()
  })

  it('leaves without setting anything up', async () => {
    const { user } = await logIn()

    await user.click(screen.getByRole('button', { name: 'Se déconnecter' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Se connecter' })).toBeVisible()
    expect(sessionStore.getSnapshot()).toEqual({ status: 'visitor' })
  })

  it('asks for the password again when the login waited too long', async () => {
    server.use(http.post(twoFactorUrls.setup, () => typedProblemResponse(401, 'invalid-token')))
    const { user } = await logIn()

    await user.click(screen.getByRole('button', { name: 'Mettre en place mon code' }))

    expect(await screen.findByText(/Ça a pris trop longtemps/)).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'Se connecter' })).toBeVisible()
  })
})
