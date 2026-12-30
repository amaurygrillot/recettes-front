import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import type { Member } from '../../api/members'
import { NAMING } from '../../app/admin/naming'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { ADMIN_ID, adminUrls, memberAccount, signInAsAdmin } from '../../test/fakeAdmin'
import { PROTECTED, twoFactorStatusHandler } from '../../test/fakeTwoFactor'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminMemberScreen } from './AdminMemberScreen'

const CODE = '482913'
const done = () => new HttpResponse(null, { status: 204 })

/** The back end with one account, and what it was asked to do to it (with the code that came). */
function serveAccount(changes: Partial<Member> = {}) {
  let account = memberAccount('odile74', changes)
  const sent: [string, string | null][] = []
  const answer = (action: string, next: Partial<Member>) => {
    return ({ request }: { request: Request }) => {
      sent.push([action, request.headers.get('X-Two-Factor-Code')])
      account = { ...account, ...next }
      return done()
    }
  }
  server.use(
    twoFactorStatusHandler({ ...PROTECTED, mandatory: true }),
    http.get(adminUrls.member, () => HttpResponse.json(account)),
    http.get(`${API_BASE_URL}/recipes`, () =>
      HttpResponse.json({
        content: ['Gratin', 'Tarte', 'Velouté', 'Soupe'].map((title) => ({
          id: title,
          title,
          createdAt: '2026-12-27T10:00:00Z',
        })),
        last: true,
        totalElements: 4,
      }),
    ),
    http.put(adminUrls.adminRole, answer('name', { admin: true })),
    http.delete(adminUrls.adminRole, answer('remove-rights', { admin: false })),
    http.put(adminUrls.suspension, answer('suspend', { suspended: true })),
    http.delete(adminUrls.suspension, answer('reinstate', { suspended: false })),
    http.post(adminUrls.codeReset, answer('reset-code', { twoFactorActive: false })),
    http.post(adminUrls.memberLogout, answer('logout', {})),
    http.delete(adminUrls.member, answer('delete', {})),
  )
  return sent
}

function open(state?: unknown) {
  return renderRoutes(
    [
      {
        element: (
          <ToastsProvider>
            <Outlet />
          </ToastsProvider>
        ),
        children: [
          { path: '/admin/membres/:id', element: <AdminMemberScreen /> },
          { path: '*', element: <p>Ailleurs</p> },
        ],
      },
    ],
    { pathname: '/admin/membres/odile74', state },
  )
}

type User = ReturnType<typeof userEvent.setup>
const press = async (user: User, name: string) => {
  await user.click(await screen.findByRole('button', { name }))
}
const sheet = () => within(screen.getByRole('dialog'))
const confirmIn = (user: User, name: string) => user.click(sheet().getByRole('button', { name }))

async function fillDanger(user: User, name = 'odile74') {
  await user.type(sheet().getByLabelText('Tape « odile74 » pour confirmer'), name)
  await user.type(sheet().getByLabelText('Code de ton application'), CODE)
}

beforeEach(signInAsAdmin)

describe('who they are', () => {
  it('says what they share, and shows their three latest recipes', async () => {
    serveAccount({ lastLoginOn: null })
    const { container } = open()

    expect(await screen.findByRole('heading', { level: 1, name: 'odile74' })).toBeVisible()
    expect(screen.getByText('Odile Martin · odile74@exemple.fr')).toBeVisible()
    expect(screen.getByText('Inscription validée le 3 déc. 2026')).toBeVisible()
    expect(screen.getByText('pas encore vue')).toBeVisible()
    expect(await screen.findByRole('link', { name: /Velouté/ })).toBeVisible()
    expect(screen.queryByRole('link', { name: /Soupe/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les 14 recettes' })).toHaveAttribute(
      'href',
      '/admin/recettes?recherche=odile74',
    )
    await expectNoAccessibilityViolations(container)
  })

  it('says that the account is gone', async () => {
    serveAccount()
    server.use(http.get(adminUrls.member, () => problemResponse(404)))
    open()
    expect(await screen.findByText('Ce compte n’existe plus.')).toBeVisible()
  })

  it('goes back to the list as it was narrowed', async () => {
    serveAccount()
    open({ search: '?nom=od' })
    expect(await screen.findByRole('link', { name: 'Membres' })).toHaveAttribute(
      'href',
      '/admin/membres?nom=od',
    )
  })

  it.each([
    ['your own account', { id: ADMIN_ID, admin: true }, /Demande à un autre admin/],
    ['a protected one', { admin: true, protectedAccount: true }, /Ce compte ne se modifie pas ici/],
  ])('lets nothing be done to %s', async (_what, changes, note) => {
    serveAccount(changes)
    open()
    expect(await screen.findByText(note)).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Actions' })).not.toBeInTheDocument()
  })
})

describe('what needs a name and a code', () => {
  it('names an administrator, then says what comes next', async () => {
    const user = userEvent.setup()
    const sent = serveAccount()
    const { container } = open()
    await press(user, 'Nommer admin')
    expect(sheet().getByRole('button', { name: 'Nommer admin' })).toBeDisabled()
    await expectNoAccessibilityViolations(container)
    await fillDanger(user)
    await confirmIn(user, 'Nommer admin')

    expect(await screen.findByText('odile74 est nommé admin.')).toBeVisible()
    expect(sent).toEqual([['name', CODE]])
    expect(await screen.findByText(/après avoir mis en place son code/)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Retirer les droits' })).toBeVisible()
  })

  it('opens on the question when it was chosen from the list', async () => {
    serveAccount()
    open(NAMING)
    expect(await screen.findByRole('dialog', { name: 'Nommer odile74 admin ?' })).toBeVisible()
  })

  it('does not let another name through', async () => {
    const user = userEvent.setup()
    serveAccount()
    open()
    await press(user, 'Supprimer le compte')
    await fillDanger(user, 'odile')
    expect(sheet().getByRole('button', { name: 'Supprimer le compte' })).toBeDisabled()
  })

  it('removes the rights', async () => {
    const user = userEvent.setup()
    const sent = serveAccount({ admin: true, twoFactorActive: true })
    open()
    await press(user, 'Retirer les droits')
    await fillDanger(user)
    await confirmIn(user, 'Retirer les droits')
    expect(await screen.findByText('odile74 n’est plus admin.')).toBeVisible()
    expect(sent).toEqual([['remove-rights', CODE]])
  })

  it('deletes the account, then goes back to the members', async () => {
    const user = userEvent.setup()
    const sent = serveAccount()
    const { router } = open()
    await press(user, 'Supprimer le compte')
    expect(sheet().getByText('14, supprimées')).toBeVisible()
    await fillDanger(user)
    await confirmIn(user, 'Supprimer le compte')

    expect(await screen.findByText('Le compte odile74 est supprimé.')).toBeVisible()
    expect(router.state.location.pathname).toBe('/admin/membres')
    expect(sent).toEqual([['delete', CODE]])
  })

  it('keeps the name when the code is refused: only the code is to do again', async () => {
    const user = userEvent.setup()
    serveAccount()
    server.use(
      http.delete(adminUrls.member, () => typedProblemResponse(403, 'two-factor-code-invalid')),
    )
    open()
    await press(user, 'Supprimer le compte')
    await fillDanger(user)
    await confirmIn(user, 'Supprimer le compte')

    await waitFor(() => {
      expect(sheet().getByLabelText('Code de ton application')).toBeInvalid()
    })
    expect(sheet().getByLabelText('Tape « odile74 » pour confirmer')).toHaveValue('odile74')
  })

  it('says that somebody else was faster', async () => {
    const user = userEvent.setup()
    serveAccount()
    server.use(http.put(adminUrls.adminRole, () => typedProblemResponse(409, 'already-admin')))
    open()
    await press(user, 'Nommer admin')
    await fillDanger(user)
    await confirmIn(user, 'Nommer admin')
    expect(await screen.findByText('odile74 est déjà admin.')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends whoever has no second factor to set it up, rather than ask for a code', async () => {
    const user = userEvent.setup()
    serveAccount()
    server.use(twoFactorStatusHandler())
    open()
    await press(user, 'Nommer admin')
    expect(await sheet().findByRole('link', { name: 'Aller à ma page Compte' })).toHaveAttribute(
      'href',
      '/compte',
    )
    expect(sheet().queryByLabelText('Code de ton application')).not.toBeInTheDocument()
  })
})

describe('what a yes is enough for', () => {
  it('disables the account, then enables it again with one press', async () => {
    const user = userEvent.setup()
    const sent = serveAccount()
    open()
    await press(user, 'Désactiver le compte')
    await confirmIn(user, 'Désactiver')
    expect(await screen.findByText('Le compte odile74 est désactivé.')).toBeVisible()

    await press(user, 'Réactiver le compte')
    expect(await screen.findByText('Le compte odile74 est réactivé.')).toBeVisible()
    expect(sent).toEqual([
      ['suspend', null],
      ['reinstate', null],
    ])
  })

  it('asks for a code too when the server wants one: it is another administrator', async () => {
    const user = userEvent.setup()
    const sent = serveAccount({ admin: true, twoFactorActive: true })
    server.use(
      http.post(adminUrls.codeReset, () => typedProblemResponse(403, 'two-factor-code-required'), {
        once: true,
      }),
    )
    open()
    await press(user, 'Remettre à zéro son code')
    await confirmIn(user, 'Remettre à zéro')
    await user.type(await screen.findByLabelText('Code de ton application'), CODE)
    await confirmIn(user, 'Remettre à zéro')

    expect(await screen.findByText('Le code de odile74 est remis à zéro.')).toBeVisible()
    expect(sent).toEqual([['reset-code', CODE]])
  })

  it('ends their sessions at once', async () => {
    const user = userEvent.setup()
    const sent = serveAccount()
    open()
    await press(user, 'Déconnecter partout')
    expect(await screen.findByText('odile74 est déconnecté partout.')).toBeVisible()
    expect(sent).toEqual([['logout', null]])
  })

  it('keeps the question when it fails', async () => {
    const user = userEvent.setup()
    serveAccount()
    server.use(http.put(adminUrls.suspension, () => problemResponse(500)))
    open()
    await press(user, 'Désactiver le compte')
    await confirmIn(user, 'Désactiver')
    expect(await sheet().findByRole('alert')).toBeVisible()
    expect(sheet().getByRole('button', { name: 'Désactiver' })).toBeEnabled()
  })
})
