import { act } from '@testing-library/react'
import type { QueryClient } from '@tanstack/react-query'

/** Reads again everything the page holds, as on coming back to it, and waits until it knows how that went. */
export async function readAgain(client: QueryClient): Promise<void> {
  await act(async () => {
    await client.refetchQueries()
    // The cache tells its observers on the next turn of the event loop.
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}
