import { onlineManager, MutationObserver, QueryObserver } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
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
