import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { buttonClassName, type ButtonSize, type ButtonVariant } from '../Button/buttonStyles'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/iconShapes'
import { strings } from './strings'

export interface LinkButtonProps {
  /** Where it goes. A control that goes somewhere is a link, even when it looks like a button. */
  to: string
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconName | undefined
  fullWidth?: boolean
  /** Opens in a new tab, and says so: for a page read beside a form that would lose what was typed. */
  newTab?: boolean
}

const NEW_TAB = { target: '_blank', rel: 'noopener' } as const

/** A link drawn as a Button, for « Retour à l'accueil », « Créer un compte »: same look, same targets. */
export function LinkButton({
  to,
  variant = 'primary',
  size = 'large',
  icon,
  fullWidth = false,
  newTab = false,
  children,
}: LinkButtonProps) {
  return (
    <Link
      to={to}
      className={buttonClassName({ variant, size, fullWidth })}
      {...(newTab ? NEW_TAB : {})}
    >
      {icon && <Icon name={icon} />}
      {children}
      {newTab && (
        <>
          {' '}
          <span className="sr-only">{strings.newTab}</span>
        </>
      )}
    </Link>
  )
}
