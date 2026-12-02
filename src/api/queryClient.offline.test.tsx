import { onlineManager, MutationObserver, QueryObserver } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiRequestError } from './failure'
import { createQueryClient } from './queryClient'

describe('the query client without a connection', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
  })

  it('sends a change at once, so that it fails and is not sent later behind the person’s back', async () => {
    onlineManager.setOnline(false)
    const send = vi.fn(() => Promise.resolve('sent'))
    const change = new MutationObserver(createQueryClient(), { mutationFn: send })

    await change.mutate()

    expect(send).toHaveBeenCalledOnce()
  })

  it('asks again for what failed once the connection is back', async () => {
    onlineManager.setOnline(false)
    const client = createQueryClient()
    client.mount()
    // Not worth a retry, so that the failure is the answer at once.
    const ask = vi.fn(() =>
      Promise.reject(new ApiRequestError({ kind: 'not-found', status: 404, detail: undefined })),
    )
    const observer = new QueryObserver(client, { queryKey: ['back'], queryFn: ask })
    const unsubscribe = observer.subscribe(() => undefined)
    await vi.waitFor(() => {
      expect(observer.getCurrentResult().isError).toBe(true)
    })

    onlineManager.setOnline(true)

    await vi.waitFor(() => {
      expect(ask).toHaveBeenCalledTimes(2)
    })
    unsubscribe()
    client.unmount()
  })

  it('asks at once too, so that a page says there is no connection instead of waiting', () => {
    onlineManager.setOnline(false)
    const ask = vi.fn(() => Promise.resolve('answer'))
    const observer = new QueryObserver(createQueryClient(), {
      queryKey: ['offline'],
      queryFn: ask,
    })

    const unsubscribe = observer.subscribe(() => undefined)

    expect(ask).toHaveBeenCalledOnce()
    unsubscribe()
  })
})
