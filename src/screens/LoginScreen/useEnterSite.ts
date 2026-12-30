import { useNavigate, useSearchParams } from 'react-router'
import { returnPathFrom } from '../../app/paths'
import { logger } from '../../lib/logger'

/** Once logged in: back to the page that asked for it, in the place of the login screen. */
export function useEnterSite(): () => void {
  const navigate = useNavigate()
  const [search] = useSearchParams()
  return () => {
    const destination = returnPathFrom(search)
    logger.info('Logged in, going back', { path: destination })
    void navigate(destination, { replace: true })
  }
}
