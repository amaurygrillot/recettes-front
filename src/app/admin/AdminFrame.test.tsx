import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { sessionStore } from '../../api/sessionStore'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { adminUrls, registration, registrationsHandler, signInAsAdmin } from '../../test/fakeAdmin'
import { fakeToken } from '../../test/fakeToken'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { routes } from '../router'

const NOT_FOUND = "Cette page n'existe pas"
const expireSession = () => {
  sessionStore.expire(sessionStore.getToken() ?? '')
}
const title = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const REGISTRATIONS = 'Comptes en attente'

function refuseReads(answer: () => Response) {
  server.use(
    http.get(adminUrls.registrations, answer),
    http.get(adminUrls.actions, answer),
    http.get(adminUrls.admins, answer),
  )
}

beforeEach(() => {
  server.use(registrationsHandler([registration('mamie.jo'), registration('jbaptiste')]))
})
afterEach(removeMatchMedia)

describe('who may come in', () => {
  it.each([
    ['a visitor', () => undefined],
    ['a member', () => sessionStore.signIn(fakeToken())],
  ])('is an unknown address for %s, and asks the server nothing', async (_who, prepare) => {
    let asked = false
    server.use(
      http.get(adminUrls.registrations, () => {
        asked = true
        return problemResponse(403)
      }),
    )
    prepare()
    renderRoutes(routes, '/admin/comptes')

    expect(await screen.findByRole('heading', { name: NOT_FOUND })).toBeInTheDocument()
    expect(screen.queryByText(REGISTRATIONS)).not.toBeInTheDocument()
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument()
    expect(asked).toBe(false)
  })

  it('shows a member the very page of any unknown address', async () => {
    sessionStore.signIn(fakeToken())
    const unknown = renderRoutes(routes, '/nulle-part')
    await screen.findByRole('main')
    const expected = unknown.container.textContent
    unknown.unmount()

    const admin = renderRoutes(routes, '/admin')
    await screen.findByRole('main')
    expect(admin.container.textContent).toBe(expected)
  })

  it('takes an administrator to the dashboard', async () => {
    const failing = () => problemResponse(500)
    server.use(
      http.get(adminUrls.dashboard, failing),
      http.get(adminUrls.visits, failing),
      http.get(adminUrls.visitedRecipes, failing),
    )
    signInAsAdmin()
    renderRoutes(routes, '/admin')
    expect(await title('Tableau de bord')).toBeVisible()
    const tabs = within(screen.getByRole('navigation', { name: 'Administration' }))
    expect(tabs.getByRole('link', { name: 'Tableau de bord' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('says on the tab of the accounts how many wait', async () => {
    signInAsAdmin()
    const { container } = renderRoutes(routes, '/admin/comptes')

    expect(await title(REGISTRATIONS)).toBeVisible()
    const tabs = within(screen.getByRole('navigation', { name: 'Administration' }))
    expect(await tabs.findByRole('link', { name: /Comptes, 2 en attente/ })).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })

  it('has its pages in a column on a desktop', async () => {
    installMatchMedia(1280)
    signInAsAdmin()
    const { container } = renderRoutes(routes, '/admin/comptes')
    await title(REGISTRATIONS)
    const menu = within(screen.getByRole('navigation', { name: 'Administration, ordinateur' }))
    expect(menu.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Tableau de bord',
      expect.stringContaining('Comptes'),
      'Membres',
      'Recettes',
      'Catégories',
      'Actions',
      'Retour au site',
    ])
    await expectNoAccessibilityViolations(container)
  })

  it('believes the server when it refuses somebody whose token says otherwise', async () => {
    refuseReads(() => problemResponse(403))
    signInAsAdmin()
    renderRoutes(routes, '/admin/comptes')
    expect(await screen.findByRole('heading', { name: NOT_FOUND })).toBeVisible()
    expect(screen.queryByRole('navigation', { name: 'Administration' })).not.toBeInTheDocument()
  })

  it('keeps the page under the dialog when the session expires', async () => {
    signInAsAdmin()
    renderRoutes(routes, '/admin/comptes')
    await title(REGISTRATIONS)
    act(() => {
      expireSession()
    })
    expect(await screen.findByRole('alertdialog')).toBeVisible()
    expect(screen.getByText(REGISTRATIONS)).toBeInTheDocument()
  })

  it('says so for an address the administration does not have', async () => {
    signInAsAdmin()
    renderRoutes(routes, '/admin/nulle-part')
    expect(await screen.findByRole('heading', { name: NOT_FOUND })).toBeVisible()
  })
})

describe('when the server closed it', () => {
  function closeAdmin() {
    refuseReads(() => typedProblemResponse(403, 'admin-session-closed'))
    signInAsAdmin()
  }

  it('opens again with a code, on the same page', async () => {
    const user = userEvent.setup()
    closeAdmin()
    const { router, container } = renderRoutes(routes, '/admin/actions?periode=week')
    expect(await title('Espace admin')).toBeVisible()
    await expectNoAccessibilityViolations(container)

    let sent: unknown
    server.use(
      http.post(adminUrls.session, async ({ request }) => {
        sent = await request.json()
        return new HttpResponse(null, { status: 204 })
      }),
      registrationsHandler(),
      http.get(adminUrls.admins, () => HttpResponse.json([])),
      http.get(adminUrls.actions, () =>
        HttpResponse.json({ content: [], last: true, totalElements: 0 }),
      ),
    )
    await user.type(screen.getByRole('textbox'), '123456')
    await user.click(screen.getByRole('button', { name: 'Valider' }))

    expect(await title('Journal des actions')).toBeVisible()
    expect(sent).toEqual({ code: '123456' })
    expect(router.state.location.search).toBe('?periode=week')
  })

  it('says that the code is not the right one, and stays closed', async () => {
    const user = userEvent.setup()
    closeAdmin()
    server.use(
      http.post(adminUrls.session, () => typedProblemResponse(403, 'two-factor-code-invalid')),
    )
    renderRoutes(routes, '/admin/comptes')
    await title('Espace admin')
    await user.type(screen.getByRole('textbox'), '123456')
    await user.click(screen.getByRole('button', { name: 'Valider' }))

    await waitFor(() => {
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription(/code/i)
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Espace admin' })).toBeVisible()
  })

  it('closes on an action too', async () => {
    const user = userEvent.setup()
    signInAsAdmin()
    server.use(
      http.delete(adminUrls.registration, () => typedProblemResponse(403, 'admin-session-closed')),
    )
    renderRoutes(routes, '/admin/comptes')
    await user.click(await screen.findByRole('button', { name: 'Refuser mamie.jo' }))
    await user.click(screen.getByRole('button', { name: 'Refuser le compte' }))
    expect(await title('Espace admin')).toBeVisible()
  })

  it('sends an administrator without a second factor to set it up', async () => {
    refuseReads(() => typedProblemResponse(403, 'two-factor-setup-required'))
    signInAsAdmin()
    renderRoutes(routes, '/admin/comptes')
    expect(await title('Protège d’abord ton compte')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Aller à ma page Compte' })).toHaveAttribute(
      'href',
      '/compte',
    )
  })
})

describe('« Plus »', () => {
  it('leads to the journal, and signs out once asked', async () => {
    const user = userEvent.setup()
    signInAsAdmin()
    const { router } = renderRoutes(routes, '/admin/plus')
    await title('Plus')
    expect(screen.getByRole('link', { name: 'Journal des actions' })).toHaveAttribute(
      'href',
      '/admin/actions',
    )
    await user.click(screen.getByRole('button', { name: 'Se déconnecter' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Se déconnecter' }),
    )
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
    expect(sessionStore.getSnapshot().status).toBe('visitor')
  })
})
