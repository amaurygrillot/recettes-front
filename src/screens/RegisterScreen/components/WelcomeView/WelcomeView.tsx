import { paths } from '../../../../app/paths'
import { AuthFrame } from '../../../../components/AuthFrame/AuthFrame'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { useFocusOnMount } from '../../../../lib/useFocusOnMount'
import { strings } from '../../strings'

export interface WelcomeViewProps {
  username: string
}

const { welcome } = strings

/**
 * What a new member sees once the account exists: « Bienvenue, odile74 ! », and that an
 * administrator still has to approve the account before they can sign in. Reading needs no
 * account, so the way out is the recipes.
 */
export function WelcomeView({ username }: WelcomeViewProps) {
  // The form that had the focus is gone: the welcome starts from its title.
  const heading = useFocusOnMount<HTMLHeadingElement>()

  return (
    <AuthFrame layout="welcome">
      <div className="flex flex-col gap-1.5">
        <h1 ref={heading} tabIndex={-1} className="font-title text-auth-state-title outline-none">
          {welcome.title(username)}
        </h1>
        <p
          aria-hidden="true"
          className="mt-1.5 origin-left -rotate-2 font-hand text-annotation-lg text-mustard-700"
        >
          {welcome.handwritten}
        </p>
      </div>
      <p className="text-body text-ink-800">{welcome.text}</p>
      <p className="text-body text-ink-800">{welcome.waiting}</p>
      <div className="mt-1.5">
        <LinkButton to={paths.home} fullWidth>
          {welcome.discover}
        </LinkButton>
      </div>
    </AuthFrame>
  )
}
