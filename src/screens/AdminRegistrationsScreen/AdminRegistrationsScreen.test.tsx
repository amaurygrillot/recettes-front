import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Link, Outlet } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sessionStore } from '../../api/sessionStore'
import { ToastsProvider } from '../../app/ToastsProvider'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { adminUrls, daysFromNow, registration, signInAsAdmin } from '../../test/fakeAdmin'
import { installMatchMedia, removeMatchMedia } from '../../test/matchMedia'
import { problemResponse, typedProblemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AdminRegistrationsScreen } from './AdminRegistrationsScreen'

/** The back end: who waits, and what it was asked to do. */
function serveRegistrations() {
  let waiting = [
    registration('tante.lise', {
      firstname: 'Lise',
      createdAt: daysFromNow(-28),
      purgedAt: daysFromNow(2),
    }),
    registration('jbaptiste'),
    registration('mamie.jo', { firstname: 'Josette', lastname: 'Morel' }),
  ]
  const approved: unknown[] = []
  const rejected: unknown[] = []
  const leave = (id: unknown) => {
    waiting = waiting.filter((account) => account.id !== id)
    return new HttpResponse(null, { status: 204 })
  }
  server.use(
    http.get(adminUrls.registrations, () => HttpResponse.json(waiting)),
    http.post(adminUrls.approval, ({ params }) => {
      approved.push(params.id)
      return leave(params.id)
    }),
    http.delete(adminUrls.registration, ({ params }) => {
      rejected.push(params.id)
      return leave(params.id)
    }),
  )
  return {
    approved,
    rejected,
    nobodyWaits: () => {
      waiting = []
    },
  }
}

function open() {
  return renderRoutes(
    [
      {
        element: (
          <ToastsProvider>
            <Outlet />
            <Link to="/ailleurs">Ailleurs</Link>
          </ToastsProvider>
        ),
        children: [
          { path: '/', element: <AdminRegistrationsScreen /> },
          { path: '/ailleurs', element: <p>Autre page</p> },
        ],
      },
    ],
    '/',
  )
}

const card = (username: string) => screen.findByRole('article', { name: username })
const press = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))

/** The user of a test whose clock is moved by hand; the network keeps the real one. */
function userOnFakeClock() {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) })
}
const elapse = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds)
  })

beforeEach(signInAsAdmin)
afterEach(() => {
  vi.useRealTimers()
  removeMatchMedia()
})

describe('the accounts that wait', () => {
  it('says who, since when and until when', async () => {
    serveRegistrations()
    const { container } = open()

    const lise = within(await card('tante.lise'))
    expect(lise.getByText('tante.lise@exemple.fr')).toBeVisible()
    expect(lise.getByText('Inscrit il y a 28 jours')).toBeVisible()
    expect(lise.getByText('Purgé dans 2 jours')).toBeVisible()
    expect(within(await card('mamie.jo')).getByText('Josette Morel')).toBeVisible()
    await expectNoAccessibilityViolations(container)
  })

  it('says that nobody waits', async () => {
    serveRegistrations().nobodyWaits()
    open()
    expect(await screen.findByText('Personne n’attend.')).toBeVisible()
  })

  it('says that the list does not load, and asks again', async () => {
    server.use(http.get(adminUrls.registrations, () => problemResponse(500)))
    const user = userEvent.setup()
    open()
    expect(await screen.findByText('La liste ne se charge pas.')).toBeVisible()

    serveRegistrations()
    await press(user, 'Réessayer')
    expect(await card('jbaptiste')).toBeVisible()
  })
})

describe('approving', () => {
  it('sends nothing for ten seconds, then sends', async () => {
    const user = userOnFakeClock()
    const back = serveRegistrations()
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')

    expect(screen.getByText('mamie.jo est validé.')).toBeVisible()
    expect(screen.queryByRole('article', { name: 'mamie.jo' })).not.toBeInTheDocument()
    await elapse(9_000)
    expect(back.approved).toEqual([])

    await elapse(1_500)
    await waitFor(() => {
      expect(back.approved).toEqual(['mamie.jo'])
    })
    expect(screen.queryByText('mamie.jo est validé.')).not.toBeInTheDocument()
  })

  it('can be taken back: nothing is ever sent', async () => {
    const user = userOnFakeClock()
    const back = serveRegistrations()
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    await press(user, 'Annuler')

    expect(await card('mamie.jo')).toBeVisible()
    await elapse(15_000)
    expect(back.approved).toEqual([])
  })

  it('goes on while the administrator looks at another page', async () => {
    const user = userOnFakeClock()
    const back = serveRegistrations()
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    await user.click(screen.getByRole('link', { name: 'Ailleurs' }))

    await elapse(10_500)
    await waitFor(() => {
      expect(back.approved).toEqual(['mamie.jo'])
    })
  })

  it('is forgotten with the session: the account still waits', async () => {
    const user = userOnFakeClock()
    const back = serveRegistrations()
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    act(() => {
      sessionStore.signOut()
    })

    await elapse(15_000)
    expect(back.approved).toEqual([])
  })

  it('names nobody to the next person when it fails after the sign-out', async () => {
    const user = userOnFakeClock()
    serveRegistrations()
    let fail: () => void = () => undefined
    const asked = vi.fn()
    server.use(
      http.post(adminUrls.approval, async () => {
        asked()
        await new Promise<void>((resolve) => (fail = resolve))
        return problemResponse(500)
      }),
    )
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    await elapse(10_500)
    await waitFor(() => {
      expect(asked).toHaveBeenCalled()
    })
    act(() => {
      sessionStore.signOut()
    })
    fail()

    await elapse(1000)
    expect(screen.queryByText('mamie.jo n’a pas été validé.')).not.toBeInTheDocument()
  })

  it('says that another administrator was first, without an error', async () => {
    const user = userOnFakeClock()
    serveRegistrations()
    server.use(http.post(adminUrls.approval, () => typedProblemResponse(409, 'already-approved')))
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    await elapse(10_500)

    expect(await screen.findByText('mamie.jo a déjà été validé, par un autre admin.')).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('brings the account back when the approval fails, and tries again', async () => {
    const user = userOnFakeClock()
    const back = serveRegistrations()
    server.use(http.post(adminUrls.approval, () => problemResponse(500), { once: true }))
    open()
    await card('mamie.jo')
    await press(user, 'Valider mamie.jo')
    await elapse(10_500)

    expect(await screen.findByText('mamie.jo n’a pas été validé.')).toBeVisible()
    expect(await card('mamie.jo')).toBeVisible()
    await press(user, 'Réessayer')
    await waitFor(() => {
      expect(back.approved).toEqual(['mamie.jo'])
    })
  })
})

describe('rejecting', () => {
  it('asks first, then deletes the account', async () => {
    const user = userEvent.setup()
    const back = serveRegistrations()
    open()
    await card('jbaptiste')
    await press(user, 'Refuser jbaptiste')
    const sheet = within(screen.getByRole('dialog', { name: 'Refuser le compte jbaptiste ?' }))
    expect(back.rejected).toEqual([])
    await user.click(sheet.getByRole('button', { name: 'Refuser le compte' }))

    expect(await screen.findByText('Le compte jbaptiste est refusé.')).toBeVisible()
    expect(back.rejected).toEqual(['jbaptiste'])
    expect(screen.queryByRole('article', { name: 'jbaptiste' })).not.toBeInTheDocument()
  })

  it('leaves everything as it is on « Annuler »', async () => {
    const user = userEvent.setup()
    const back = serveRegistrations()
    open()
    await card('jbaptiste')
    await press(user, 'Refuser jbaptiste')
    await press(user, 'Annuler')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(back.rejected).toEqual([])
  })

  it('says that the account was approved meanwhile', async () => {
    const user = userEvent.setup()
    serveRegistrations()
    server.use(
      http.delete(adminUrls.registration, () => typedProblemResponse(409, 'already-approved')),
    )
    open()
    await card('jbaptiste')
    await press(user, 'Refuser jbaptiste')
    await press(user, 'Refuser le compte')

    expect(
      await screen.findByText('jbaptiste a déjà été validé, par un autre admin.'),
    ).toBeVisible()
  })

  it('keeps the question open on a failure', async () => {
    const user = userEvent.setup()
    serveRegistrations()
    server.use(http.delete(adminUrls.registration, () => problemResponse(500)))
    open()
    await card('jbaptiste')
    await press(user, 'Refuser jbaptiste')
    await press(user, 'Refuser le compte')

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toBeVisible()
  })
})

describe('on a desktop', () => {
  it('approves several accounts at once', async () => {
    installMatchMedia(1280)
    const user = userOnFakeClock()
    const back = serveRegistrations()
    const { container } = open()
    await user.click(await screen.findByRole('checkbox', { name: 'Choisir tante.lise' }))
    await user.click(screen.getByRole('checkbox', { name: 'Choisir jbaptiste' }))
    expect(screen.getByText('2 comptes choisis')).toBeVisible()
    await press(user, 'Valider la sélection')

    expect(screen.getByText('2 comptes sont validés.')).toBeVisible()
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    await elapse(10_500)
    await waitFor(() => {
      expect(back.approved).toEqual(['tante.lise', 'jbaptiste'])
    })
    vi.useRealTimers()
    await expectNoAccessibilityViolations(container)
  })

  it('unticks', async () => {
    installMatchMedia(1280)
    const user = userEvent.setup()
    serveRegistrations()
    open()
    const box = await screen.findByRole('checkbox', { name: 'Choisir jbaptiste' })
    await user.click(box)
    expect(screen.getByText('1 compte choisi')).toBeVisible()
    await user.click(box)
    expect(screen.queryByRole('button', { name: 'Valider la sélection' })).not.toBeInTheDocument()
  })
})
