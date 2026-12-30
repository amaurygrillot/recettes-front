import { useLocation, useSearchParams } from 'react-router'
import type { NextLoginStep } from '../../../../api/auth'
import { LoginIntentNote } from '../../../../app/addToList/LoginIntentNote'
import { loginNoticeOf } from '../../../../app/loginNotice'
import { paths, returnPathFrom } from '../../../../app/paths'
import { strings as appStrings } from '../../../../app/strings'
import { AuthFrame } from '../../../../components/AuthFrame/AuthFrame'
import { ErrorBanner } from '../../../../components/ErrorBanner/ErrorBanner'
import { InfoNote } from '../../../../components/InfoNote/InfoNote'
import { LinkButton } from '../../../../components/LinkButton/LinkButton'
import { PasswordField } from '../../../../components/PasswordField/PasswordField'
import { SubmitButton } from '../../../../components/SubmitButton/SubmitButton'
import { TextField } from '../../../../components/TextField/TextField'
import { strings } from '../../strings'
import { useLoginForm } from '../../useLoginForm'
import { LoginHeader } from '../LoginHeader/LoginHeader'

const { auth } = appStrings

export interface CredentialsStepProps {
  /** What followed the password took too long: it has to be typed again, and this says why. */
  tooLate: boolean
  onNextStep: (next: NextLoginStep) => void
}

/**
 * The username and the password, which is the whole login of an account without a second factor. Mijotine welcomes
 * (beside the form on a desktop), and one message on top says why a login is refused.
 */
export function CredentialsStep({ tooLate, onNextStep }: CredentialsStepProps) {
  const { register, errors, isPending, failureText, rejected, submit } = useLoginForm(onNextStep)
  const [search] = useSearchParams()
  const notice = loginNoticeOf(useLocation().state)

  return (
    <AuthFrame
      layout="login"
      emblem="mascot"
      header={<LoginHeader />}
      onSubmit={(event) => void submit(event)}
    >
      {/* On a phone the welcome sentence is the title the eye reads; the card of a larger screen has its own. */}
      <h1 className="sr-only font-title text-page-title-lg tablet:not-sr-only desktop:text-auth-title-lg">
        {strings.title}
      </h1>
      {tooLate ? (
        <InfoNote>{strings.tooLate}</InfoNote>
      ) : (
        notice && <InfoNote>{appStrings.loginNotices[notice]}</InfoNote>
      )}
      <LoginIntentNote returnPath={returnPathFrom(search)} />
      {failureText && <ErrorBanner message={failureText} />}
      <TextField
        label={auth.usernameLabel}
        autoComplete="username"
        autoCapitalize="none"
        disabled={isPending}
        error={errors.username?.message}
        {...register('username')}
      />
      <PasswordField
        label={auth.passwordLabel}
        autoComplete="current-password"
        disabled={isPending}
        // A refused login frames the password, the field the person will retype; the banner says why.
        invalid={rejected}
        error={errors.password?.message}
        {...register('password')}
      />
      <div className="mt-1.5 flex flex-col gap-4 desktop:flex-row desktop:items-center desktop:gap-3">
        <div className="desktop:flex-1">
          <SubmitButton
            pending={isPending}
            label={strings.submit}
            pendingLabel={strings.submitting}
          />
        </div>
        <LinkButton to={paths.forgotPassword} variant="quiet" size="medium">
          {auth.forgotPassword}
        </LinkButton>
      </div>
      <hr className="border-t-2 border-dashed border-ink-500" />
      <LinkButton to={paths.register} variant="secondary" size="medium" fullWidth>
        {strings.register}
      </LinkButton>
    </AuthFrame>
  )
}
