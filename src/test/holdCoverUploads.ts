import { vi } from 'vitest'

/**
 * Keeps every upload of a list's photo on its way until it is given up. MSW cannot delay a multipart
 * request under jsdom (the body it re-sends no longer matches its length), so the request is held here.
 */
export function holdCoverUploads() {
  const real = globalThis.fetch
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    if (input instanceof Request && input.method === 'PUT' && input.url.endsWith('/cover')) {
      return new Promise<Response>((_resolve, reject) => {
        input.signal.addEventListener('abort', () => {
          reject(new DOMException('Given up', 'AbortError'))
        })
      })
    }
    return real(input, init)
  })
}
