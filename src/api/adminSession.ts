import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminKeys } from './adminKeys'
import { api } from './client'
import { unwrapEmpty } from './unwrap'

/**
 * Opens the administration again with a code of the application, after the server closed it (15 minutes without a
 * request). The session of the site never ended: the token stays the same.
 */
export function useReopenAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => unwrapEmpty(api.POST('/admin/session', { body: { code } })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all })
    },
  })
}
