import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { Outlet } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../api/apiConfig'
import { sessionStore } from '../../api/sessionStore'
import { SessionExpiredDialog } from '../../app/SessionExpiredDialog'
import { SessionNoticeProvider } from '../../app/SessionNoticeProvider'
import { ToastsProvider } from '../../app/ToastsProvider'
import { memberKey } from '../../lib/memberStorage'
import { expectNoAccessibilityViolations } from '../../test/expectNoAccessibilityViolations'
import { fakeToken } from '../../test/fakeToken'
import { problemResponse } from '../../test/problem'
import { renderRoutes } from '../../test/renderRoutes'
import { server } from '../../test/server'
import { AccountScreen } from './AccountScreen'

const deleteUrl = `${API_BASE_URL}/users/delete`
const MEMBER = { username: 'odile74', userId: 'u-1', roles: ['USER'] }
const DRAFT_KEY = memberKey(MEMBER.userId, 'draft.new')
const COOKING_KEY = 'recettes.cooking.r-1'

function renderAccount() {
  return renderRoutes(
    [
      {
        element: (
          <SessionNoticeProvider>
            <ToastsProvider>
              <Outlet />
              <SessionExpiredDialog />
            </ToastsProvider>
          </SessionNoticeProvider>
        ),
        children: [
          { path: '/compte', element: <AccountScreen /> },
          { path: '/', element: <p>Page d’accueil</p> },
          { path: '/connexion', element: <p>Page de connexion</p> },
        ],
      },
    ],
    '/compte',
    (client) => {
      // A public query the deletion must not leave behind: the feed still shows the member's recipes.
      client.setQueryData(['recipes', 'feed'], { content: [] })
    },
  )
}

/** Answers `respond` to the deletion, and remembers what was sent. */
function answerDeletion(respond: () => Response | Promise<Response>) {
  const sent: unknown[] = []
  server.use(
    http.post(deleteUrl, async ({ request }) => {
      sent.push(await request.json())
      return respond()
    }),
  )
  return sent
}

function lastAdministratorConflict() {
  return HttpResponse.json(
    {
      type: 'urn:recettes:problem:last-administrator',
      status: 409,
      title: 'Conflict',
      detail: 'The last administrator cannot delete their account',
    },
    { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

/** The field of the question (the e-mail and password cards have one of the same name). */
const password = () =>
  within(screen.getByRole('alertdialog')).getByLabelText('Mot de passe actuel', {
    selector: 'input',
  })

/** Opens the question from the card, types `typed` in its field (if any) and answers it. */
async function confirmDeletion(typed = 'mon-mot-de-passe') {
  const user = userEvent.setup()
  const rendered = renderAccount()
  await user.click(screen.getByRole('button', { name: 'Supprimer mon compte' }))
  const dialog = await screen.findByRole('alertdialog')
  if (typed !== '') await user.type(password(), typed)
  await user.click(within(dialog).getByRole('button', { name: 'Supprimer définitivement' }))
  return { user, dialog, ...rendered }
}

describe('Deleting the account', () => {
  beforeEach(() => {
    expect(sessionStore.signIn(fakeToken(MEMBER))).toBe(true)
    window.localStorage.setItem(DRAFT_KEY, '{}')
    window.localStorage.setItem(COOKING_KEY, '2')
  })

  afterEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it('has its own card at the bottom of the page, saying what goes', () => {
    renderAccount()

    const card = within(screen.getByRole('region', { name: 'Supprimer mon compte' }))
    expect(card.getByText(/tes recettes, tes listes et tes photos/)).toBeVisible()
    expect(card.getByRole('button', { name: 'Supprimer mon compte' })).toBeVisible()
  })

  it('asks first, says what goes, and puts the password field in focus', async () => {
    const user = userEvent.setup()
    renderAccount()
    await user.click(screen.getByRole('button', { name: 'Supprimer mon compte' }))

    const dialog = await screen.findByRole('alertdialog', { name: 'Supprimer ton compte ?' })
    expect(dialog).toHaveAccessibleDescription(
      /Tes recettes partent avec ton compte, y compris des listes des autres membres, et aussi tes listes et tes photos/,
    )
    await waitFor(() => {
      expect(password()).toHaveFocus()
    })
    const buttons = within(dialog)
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(buttons.slice(-2)).toEqual(['Garder mon compte', 'Supprimer définitivement'])
    await expectNoAccessibilityViolations(document.body)
  })

  it('sends nothing and closes on « Garder mon compte »', async () => {
    const sent = answerDeletion(() => new HttpResponse(null, { status: 204 }))
    const user = userEvent.setup()
    renderAccount()
    await user.click(screen.getByRole('button', { name: 'Supprimer mon compte' }))
    await user.type(password(), 'mon-mot-de-passe')

    await user.click(screen.getByRole('button', { name: 'Garder mon compte' }))

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
    expect(sent).toEqual([])
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member' })
  })

  it('asks for the password, and sends nothing without it', async () => {
    const sent = answerDeletion(() => new HttpResponse(null, { status: 204 }))
    await confirmDeletion('')

    expect(await screen.findByText('Indique ton mot de passe actuel.')).toBeVisible()
    expect(password()).toHaveAccessibleDescription(/Indique ton mot de passe actuel/)
    expect(sent).toEqual([])
  })

  it('deletes, forgets the member on this device, and goes home with a notification (204)', async () => {
    const sent = answerDeletion(() => new HttpResponse(null, { status: 204 }))
    const { client } = await confirmDeletion('mon-mot-de-passe')

    expect(await screen.findByText('Page d’accueil')).toBeVisible()
    expect(screen.getByText('Ton compte est supprimé')).toBeVisible()
    expect(sent).toEqual([{ currentPassword: 'mon-mot-de-passe' }])
    expect(sessionStore.getSnapshot()).toEqual({ status: 'visitor' })
    expect(client.getQueryCache().getAll()).toEqual([])
    expect(window.localStorage.getItem(DRAFT_KEY)).toBeNull()
    expect(window.localStorage.getItem(COOKING_KEY)).toBeNull()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('counts an account already gone (404) as deleted', async () => {
    answerDeletion(() => problemResponse(404))
    await confirmDeletion()

    expect(await screen.findByText('Page d’accueil')).toBeVisible()
    expect(screen.getByText('Ton compte est supprimé')).toBeVisible()
    expect(sessionStore.getSnapshot()).toEqual({ status: 'visitor' })
    expect(window.localStorage.getItem(DRAFT_KEY)).toBeNull()
  })

  it('says a wrong password (403) on its field, keeps the question and deletes nothing', async () => {
    answerDeletion(() => problemResponse(403))
    const { dialog } = await confirmDeletion()

    expect(await within(dialog).findByText('Le mot de passe actuel est incorrect.')).toBeVisible()
    expect(password()).toHaveFocus()
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member' })
    expect(window.localStorage.getItem(DRAFT_KEY)).toBe('{}')
  })

  it('says a password the back end found missing (400) on its field', async () => {
    answerDeletion(() => problemResponse(400))
    const { dialog } = await confirmDeletion()

    expect(await within(dialog).findByText('Indique ton mot de passe actuel.')).toBeVisible()
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says the last administrator must hand the role over first (409 last-administrator)', async () => {
    answerDeletion(lastAdministratorConflict)
    const { dialog } = await confirmDeletion()

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "Ton compte n'a pas été supprimé. Ton compte est le seul compte administrateur : donne ce rôle à un autre compte avant de supprimer le tien.",
    )
    expect(password()).toHaveValue('')
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member' })
  })

  it.each([
    [
      'the server cannot be reached',
      () => HttpResponse.error(),
      'Impossible de joindre le serveur. Vérifie ta connexion, puis réessaie.',
    ],
    [
      'the server fails (500)',
      () => problemResponse(500),
      'Le serveur a rencontré un problème. Réessaie dans un moment.',
    ],
  ])('says the account was not deleted when %s', async (_case, respond, cause) => {
    answerDeletion(respond)
    const { dialog } = await confirmDeletion()

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      `Ton compte n'a pas été supprimé. ${cause}`,
    )
    expect(sessionStore.getSnapshot()).toMatchObject({ status: 'member' })
    expect(window.localStorage.getItem(DRAFT_KEY)).toBe('{}')
  })

  it('leaves a session that ended (401) to the session dialog, which says the account is still there', async () => {
    answerDeletion(() => problemResponse(401))
    await confirmDeletion()

    const sessionDialog = await screen.findByRole('alertdialog', { name: 'Ta session a expiré.' })
    expect(sessionDialog).toHaveAccessibleDescription(
      'Ton compte n’a pas été supprimé. Reconnecte-toi pour continuer : tu reviendras sur ta page Compte.',
    )
    expect(screen.getAllByRole('alertdialog')).toHaveLength(1)
    expect(screen.queryByText('Ton compte est supprimé')).not.toBeInTheDocument()
    // Nothing was deleted, so nothing is forgotten but the token.
    expect(window.localStorage.getItem(DRAFT_KEY)).toBe('{}')
  })

  it('cannot be sent twice nor called off while it is on its way', async () => {
    const sent = answerDeletion(async () => {
      await delay(50)
      return new HttpResponse(null, { status: 204 })
    })
    const { user, dialog } = await confirmDeletion()

    const confirm = within(dialog).getByRole('button', { name: 'Suppression…' })
    expect(within(dialog).getByRole('button', { name: 'Garder mon compte' })).toBeDisabled()
    await user.click(confirm)

    expect(await screen.findByText('Page d’accueil')).toBeVisible()
    expect(sent).toHaveLength(1)
  })
})
