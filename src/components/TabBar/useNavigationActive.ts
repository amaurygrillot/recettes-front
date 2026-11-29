import { useLocation } from 'react-router'

interface ActiveRule {
  to: string
  end?: boolean | undefined
  alsoActiveOn?: readonly string[] | undefined
}

/**
 * Whether a tab is the current one: its own page (and the pages beneath it, unless `end`), and the
 * other paths it keeps lit (« Mes recettes » is lit on the whole carnet, « Mes listes » and a list included).
 */
export function useNavigationActive({ to, end = false, alsoActiveOn = [] }: ActiveRule): boolean {
  const { pathname } = useLocation()
  const here = pathname.replace(/\/+$/, '').toLowerCase() || '/'
  const on = (base: string) => here === base || here.startsWith(`${base}/`)
  return (end ? here === to : on(to)) || alsoActiveOn.some(on)
}
