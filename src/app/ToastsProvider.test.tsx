import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { sessionStore } from '../api/sessionStore'
import { fakeToken } from '../test/fakeToken'
import { ToastsProvider } from './ToastsProvider'
import { useToasts } from './useToasts'

function Trigger({ retry }: { retry?: () => void }) {
  const toasts = useToasts()
  return (
    <>
      <button
        type="button"
        onClick={() => {
          toasts.success('Profil mis à jour')
        }}
      >
        réussir
      </button>
      <button
        type="button"
        onClick={() => {
          toasts.failure({ message: 'Enregistrement impossible.', detail: 'Cause', retry })
        }}
      >
        échouer
      </button>
    </>
  )
}

function Teller() {
  const toasts = useToasts()
  return (
    <button
      type="button"
      onClick={() => {
        toasts.info('Cette liste n’existe plus.')
      }}
    >
      prévenir
    </button>
  )
}

/** Ends the session and says so at once, as the account deletion does. */
function Leaver() {
  const toasts = useToasts()
  return (
    <button
      type="button"
      onClick={() => {
        sessionStore.signOut()
        toasts.success('Ton compte est supprimé')
      }}
    >
      partir
    </button>
  )
}

function Remover({ undo }: { undo: () => void }) {
  const toasts = useToasts()
  return (
    <button
      type="button"
      onClick={() => {
        toasts.success('Ingrédient retiré.', { action: { label: 'Annuler', run: undo } })
      }}
    >
      retirer
    </button>
  )
}

/** Two removals that replace one another, as the list's « Retirée de … ». */
function Removals() {
  const toasts = useToasts()
  const remove = (recipe: string) => {
    toasts.success(`Retirée : ${recipe}.`, {
      action: { label: 'Annuler', run: () => undefined },
      replaces: 'removal',
    })
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          remove('tarte')
        }}
      >
        retirer la tarte
      </button>
      <button
        type="button"
        onClick={() => {
          remove('bûche')
        }}
      >
        retirer la bûche
      </button>
    </>
  )
}

function renderRemovals() {
  render(
    <ToastsProvider>
      <Removals />
    </ToastsProvider>,
  )
  return userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
}

const later = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function renderTrigger(retry?: () => void) {
  render(
    <ToastsProvider>
      <Trigger {...(retry === undefined ? {} : { retry })} />
    </ToastsProvider>,
  )
  return userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })
}

describe('ToastsProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows a success as a status, and takes it away by itself after a few seconds', async () => {
    const user = renderTrigger()

    await user.click(screen.getByRole('button', { name: 'réussir' }))
    expect(screen.getByRole('status')).toHaveTextContent('Profil mis à jour')
    act(() => {
      vi.advanceTimersByTime(3900)
    })
    expect(screen.getByRole('status')).toBeVisible()
    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('says what is only worth knowing, and takes it away by itself too', async () => {
    render(
      <ToastsProvider>
        <Teller />
      </ToastsProvider>,
    )
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })

    await user.click(screen.getByRole('button', { name: 'prévenir' }))
    expect(screen.getByRole('status')).toHaveTextContent('Cette liste n’existe plus.')
    later(4100)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps a failure on the screen until it is closed', async () => {
    const user = renderTrigger()

    await user.click(screen.getByRole('button', { name: 'échouer' }))
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Enregistrement impossible.Cause')
    await user.click(screen.getByRole('button', { name: 'Fermer la notification' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers « Réessayer » only when there is something to retry, and retrying closes it', async () => {
    const retry = vi.fn()
    const user = renderTrigger(retry)

    await user.click(screen.getByRole('button', { name: 'échouer' }))
    await user.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(retry).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has no « Réessayer » for a failure that retrying would not change', async () => {
    const user = renderTrigger()

    await user.click(screen.getByRole('button', { name: 'échouer' }))

    expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument()
  })

  it('stacks several notifications and closes them one by one', async () => {
    const user = renderTrigger()

    await user.click(screen.getByRole('button', { name: 'échouer' }))
    await user.click(screen.getByRole('button', { name: 'échouer' }))
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    const [first] = screen.getAllByRole('button', { name: 'Fermer la notification' })
    if (first === undefined) throw new Error('No notification to close')
    await user.click(first)

    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('lets a success be taken back, and then takes it away', async () => {
    const undo = vi.fn()
    render(
      <ToastsProvider>
        <Remover undo={undo} />
      </ToastsProvider>,
    )
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) })

    await user.click(screen.getByRole('button', { name: 'retirer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Ingrédient retiré.')
    await user.click(screen.getByRole('button', { name: 'Annuler' }))

    expect(undo).toHaveBeenCalledOnce()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows only the latest of notifications that replace one another', async () => {
    const user = renderRemovals()

    await user.click(screen.getByRole('button', { name: 'retirer la tarte' }))
    await user.click(screen.getByRole('button', { name: 'retirer la bûche' }))

    expect(screen.getByRole('status')).toHaveTextContent('Retirée : bûche.')
    expect(screen.queryByText('Retirée : tarte.')).not.toBeInTheDocument()
  })

  it('keeps a success that can be taken back while the pointer is on it, then four seconds more', async () => {
    const user = renderRemovals()
    await user.click(screen.getByRole('button', { name: 'retirer la tarte' }))

    await user.hover(screen.getByRole('status'))
    later(10_000)
    expect(screen.getByRole('status')).toBeVisible()
    await user.unhover(screen.getByRole('status'))
    later(3900)
    expect(screen.getByRole('status')).toBeVisible()
    later(200)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps it while one of its buttons has the focus', async () => {
    const user = renderRemovals()
    await user.click(screen.getByRole('button', { name: 'retirer la tarte' }))

    act(() => {
      screen.getByRole('button', { name: 'Annuler' }).focus()
    })
    later(10_000)
    expect(screen.getByRole('status')).toBeVisible()
    act(() => {
      screen.getByRole('button', { name: 'retirer la tarte' }).focus()
    })
    later(4100)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it.each([
    [
      'signs out',
      () => {
        sessionStore.signOut()
      },
    ],
    ['gives way to another', () => sessionStore.signIn(fakeToken({ userId: 'u-2' }))],
  ])('takes every notification away when the member %s', async (_name, change) => {
    sessionStore.signIn(fakeToken({ userId: 'u-1' }))
    const user = renderTrigger()
    await user.click(screen.getByRole('button', { name: 'échouer' }))

    act(() => {
      change()
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps what is said right after the member signed out, in the same update', async () => {
    sessionStore.signIn(fakeToken({ userId: 'u-1' }))
    const user = userEvent.setup()
    render(
      <ToastsProvider>
        <Leaver />
      </ToastsProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'partir' }))

    expect(screen.getByText('Ton compte est supprimé')).toBeVisible()
  })

  it('keeps what it shows to a visitor who signs in', async () => {
    const user = renderTrigger()
    await user.click(screen.getByRole('button', { name: 'échouer' }))

    act(() => {
      sessionStore.signIn(fakeToken({ userId: 'u-1' }))
    })

    expect(screen.getByRole('alert')).toBeVisible()
  })

  it('has its own named region, always on the page', () => {
    renderTrigger()

    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument()
  })

  it('refuses to be used without a provider: a notification must never be lost silently', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    expect(() => render(<Trigger />)).toThrow('useToasts needs a ToastsProvider above it')

    quiet.mockRestore()
  })
})
