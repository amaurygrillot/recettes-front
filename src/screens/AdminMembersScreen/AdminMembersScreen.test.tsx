import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Administrator, MemberSummary } from '../../api/members'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import {
  ADMIN_ID,
  administrator,
  adminUrls,
  memberSummary,
  signInAsAdmin,
} from '../../test/fakeAdmin'
import { twoFactorStatusHandler } from '../../test/fakeTwoFactor'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminMembersScreen } from './AdminMembersScreen'
import { NameAdminScreen } from './NameAdminScreen'

/** The back end: it finds by name, and notes what it was asked. */
function serveMembers(members: readonly MemberSummary[], admins: readonly Administrator[] = []) {
  const asked: URLSearchParams[] = []
  server.use(
    twoFactorStatusHandler({ mandatory: true, active: true }),
    http.get(adminUrls.admins, () => HttpResponse.json(admins)),
    http.get(adminUrls.members, ({ request }) => {
      const query = new URL(request.url).searchParams
      asked.push(query)
      const content = members.filter(({ username }) => username.includes(query.get('name') ?? ''))
      return HttpResponse.json({ content, last: true, totalElements: content.length })
    }),
  )
  return asked
}

const MEMBERS = [
  memberSummary('odile74'),
  memberSummary('marcel_b', { admin: true, recipeCount: 22 }),
  memberSummary('toto', { suspended: true, recipeCount: 1 }),
]

function open(path = '/') {
  return renderRoutes(
    [
      { path: '/', element: <AdminMembersScreen /> },
      { path: '/nommer', element: <NameAdminScreen /> },
      { path: '*', element: <p>Ailleurs</p> },
    ],
    path,
  )
}

beforeEach(signInAsAdmin)
afterEach(removeMatchMedia)

describe('everybody', () => {
  it('lists the members, who is an administrator and who is disabled', async () => {
    serveMembers(MEMBERS)
    const { container } = open()

    expect(await screen.findByRole('link', { name: /odile74.*14 recettes/ })).toHaveAttribute(
      'href',
      '/admin/membres/odile74',
    )
    expect(screen.getByRole('link', { name: /marcel_b.*Admin/ })).toBeVisible()
    expect(screen.getByRole('link', { name: /toto.*Désactivé/ })).toBeVisible()
    expect(screen.getByText('3 membres')).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })

  it('finds a name once the typing pauses, and clears it when nobody has it', async () => {
    const user = userEvent.setup()
    const asked = serveMembers(MEMBERS)
    const { router } = open()
    await screen.findByText('3 membres')
    await user.type(screen.getByRole('searchbox'), 'gertrude')

    expect(await screen.findByText('Personne à ce nom')).toBeVisible()
    expect(asked.map((query) => query.get('name'))).toEqual([null, 'gertrude'])
    expect(router.state.location.search).toBe('?nom=gertrude')

    const [, clear] = screen.getAllByRole('button', { name: 'Effacer la recherche' })
    await user.click(clear ?? document.body)
    expect(await screen.findByText('3 membres')).toBeVisible()
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('orders them as asked, and keeps it in the address', async () => {
    const user = userEvent.setup()
    const asked = serveMembers(MEMBERS)
    const { router } = open()
    await screen.findByText('3 membres')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Trier' }), 'Nom, de A à Z')

    await waitFor(() => {
      expect(asked.at(-1)?.get('sortBy')).toBe('USERNAME')
    })
    expect(asked.at(-1)?.get('direction')).toBe('ASC')
    expect(router.state.location.search).toBe('?tri=USERNAME-ASC')
  })

  it('orders from the headers of the table on a desktop, one way then the other', async () => {
    installMatchMedia(1280)
    const user = userEvent.setup()
    const asked = serveMembers(MEMBERS)
    const { container } = open()
    const lists = await screen.findByRole('button', { name: 'Listes' })
    expect(screen.getByRole('columnheader', { name: 'Inscription' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
    await user.click(lists)
    await user.click(screen.getByRole('button', { name: 'Listes' }))

    await waitFor(() => {
      expect(asked.at(-1)?.toString()).toContain('sortBy=LIST_COUNT&direction=ASC')
    })
    expect(screen.getByRole('columnheader', { name: 'Listes' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    expect(screen.getByRole('combobox', { name: 'Trier' })).toHaveDisplayValue(
      'Listes, du moins au plus',
    )
    await expectNoAccessibilityViolations(container)
  })

  it('says that the list does not load', async () => {
    serveMembers([])
    server.use(http.get(adminUrls.members, () => problemResponse(500)))
    open()
    expect(await screen.findByText('La liste ne se charge pas.')).toBeVisible()
  })
})

describe('the administrators', () => {
  const ADMINS = [
    administrator('chef.mijotine', { protectedAccount: true }),
    administrator('marcel_b', { twoFactorActive: false }),
    administrator('papi.lu', { id: ADMIN_ID }),
  ]

  it('says since when, and who still has to set up their code', async () => {
    const user = userEvent.setup()
    serveMembers(MEMBERS, ADMINS)
    const { container } = open()
    await user.click(await screen.findByRole('button', { name: 'Admins' }))

    expect(screen.getByRole('button', { name: 'Admins · 3' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('link', { name: /chef.mijotine.*Protégé/ })).toBeVisible()
    expect(
      await screen.findByRole('link', {
        name: /marcel_b.*depuis le 20 nov. 2026.*Code à mettre en place/,
      }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: /papi.lu.*c’est toi/ })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Nommer un admin' })).toHaveAttribute(
      'href',
      '/admin/membres/nommer',
    )
    await expectNoAccessibilityViolations(container)
  })

  it('does not ask for a code the server does not want', async () => {
    serveMembers(MEMBERS, ADMINS)
    server.use(twoFactorStatusHandler({ mandatory: false }))
    open('/?admins=oui')
    expect(await screen.findByRole('link', { name: /marcel_b.*Pas de code/ })).toBeVisible()
  })

  it('is a table on a desktop, with who named them', async () => {
    installMatchMedia(1280)
    serveMembers(MEMBERS, ADMINS)
    const { container } = open('/?admins=oui')
    const row = within(await screen.findByRole('row', { name: /marcel_b/ }))
    expect(row.getByRole('cell', { name: 'toi' })).toBeVisible()
    expect(row.getByRole('cell', { name: '20 nov. 2026' })).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })
})

describe('naming one', () => {
  it('offers the members, not a disabled one, and says who already is', async () => {
    serveMembers(MEMBERS)
    const { container } = open('/nommer')

    expect(await screen.findByRole('link', { name: /odile74/ })).toBeVisible()
    expect(screen.getByText('déjà admin')).toBeVisible()
    expect(screen.queryByRole('link', { name: /marcel_b/ })).not.toBeInTheDocument()
    expect(screen.queryByText('toto')).not.toBeInTheDocument()
    await expectNoAccessibilityViolations(container)
  })

  it('leads to the accounts that wait when nobody has this name', async () => {
    serveMembers(MEMBERS)
    open('/nommer?nom=gertrude')
    expect(
      await screen.findByRole('link', { name: 'Voir les comptes en attente' }),
    ).toHaveAttribute('href', '/admin/comptes')
  })
})
