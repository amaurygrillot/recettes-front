import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signOut } from '../api/session'
import { logger } from '../lib/logger'
import { paths } from './paths'

/** « Se déconnecter », asked first (`LogoutDialog`), then back to the home page. */
export function useLogout() {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)

  return {
    asking,
    ask: () => {
      setAsking(true)
    },
    stay: () => {
      setAsking(false)
    },
    confirm: () => {
      logger.info('The member signs out')
      signOut()
      void navigate(paths.home)
    },
  }
}
