import { useState } from 'react'
import { useLocation } from 'react-router'
import { CodeSubmitButton } from '../../../../app/codeEntry/CodeSubmitButton'
import { loginNoticeOf } from '../../../../app/loginNotice'
import { AuthFrame } from '../../../../components/AuthFrame/AuthFrame'
import { Button } from '../../../../components/Button/Button'
import { CodeField } from '../../../../components/CodeField/CodeField'
import { ErrorBanner } from '../../../../components/ErrorBanner/ErrorBanner'
import { InfoNote } from '../../../../components/InfoNote/InfoNote'
import { StepProgress } from '../../../../components/StepProgress/StepProgress'
import { TextField } from '../../../../components/TextField/TextField'
import { useFocusOnMount } from '../../../../lib/useFocusOnMount'
import { strings } from '../../strings'
import { useCodeLogin } from '../../useCodeLogin'
import { LostCodes } from '../LostCodes/LostCodes'

export interface CodeStepProps {
  /** What the first step of the login answered. */
  twoFactorToken: string
  /** More than 15 minutes since the password: it has to be typed again. */
  onTooLate: () => void
  /** Back to the username and the password. */
  onRestart: () => void
}

/** « Étape 2 sur 2 »: a code of the application, or a recovery code for whoever lost their phone. */
export function CodeStep({ twoFactorToken, onTooLate, onRestart }: CodeStepProps) {
  const { entry, isPending, submit } = useCodeLogin(twoFactorToken, onTooLate)
  const [everythingLost, setEverythingLost] = useState(false)
  const passwordJustChanged = loginNoticeOf(useLocation().state) === 'password-changed'

  if (everythingLost) return <LostCodes onRestart={onRestart} />

  const withRecovery = entry.kind === 'recovery'
  const words = withRecovery ? strings.recovery : strings.code

  return (
    <AuthFrame
      layout="form"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <StepProgress step={2} total={2} />
      <h1 className="font-title text-page-title">{words.title}</h1>
      {passwordJustChanged && <InfoNote>{strings.passwordChanged}</InfoNote>}
      <p className="text-body text-ink-900">{words.intro}</p>
      {entry.bannerText && <ErrorBanner message={entry.bannerText} />}
      {withRecovery ? (
        <RecoveryCodeInput
          value={entry.code}
          onChange={entry.setCode}
          error={entry.fieldError}
          disabled={entry.waiting > 0}
          readOnly={isPending}
        />
      ) : (
        <ApplicationCodeInput
          value={entry.code}
          onChange={entry.setCode}
          error={entry.fieldError}
          disabled={entry.waiting > 0}
          readOnly={isPending}
        />
      )}
      <CodeSubmitButton entry={entry} pending={isPending} />
      {!isPending && (
        <div className="flex flex-col gap-2">
          <Button
            variant="quiet"
            size="medium"
            fullWidth
            onClick={() => {
              entry.setKind(withRecovery ? 'application' : 'recovery')
            }}
          >
            {words.other}
          </Button>
          {withRecovery && (
            <Button
              variant="quiet"
              size="medium"
              fullWidth
              onClick={() => {
                setEverythingLost(true)
              }}
            >
              {strings.recovery.lost}
            </Button>
          )}
        </div>
      )}
    </AuthFrame>
  )
}

interface CodeInputProps {
  value: string
  onChange: (code: string) => void
  error: string | undefined
  disabled: boolean
  readOnly: boolean
}

/** Both fields take the focus as they appear: the code can be typed or pasted at once. */
function ApplicationCodeInput(props: CodeInputProps) {
  const ref = useFocusOnMount<HTMLInputElement>()
  return <CodeField {...props} ref={ref} />
}

function RecoveryCodeInput({ onChange, ...props }: CodeInputProps) {
  const ref = useFocusOnMount<HTMLInputElement>()
  return (
    <TextField
      {...props}
      ref={ref}
      label={strings.recovery.label}
      placeholder={strings.recovery.placeholder}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      maxLength={32}
      onChange={(event) => {
        onChange(event.target.value)
      }}
    />
  )
}
