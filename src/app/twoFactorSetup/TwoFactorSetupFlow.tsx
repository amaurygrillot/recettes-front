import { AuthFrame, type AuthFrameProps } from '../../components/AuthFrame/AuthFrame'
import { Button } from '../../components/Button/Button'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { QrCode } from '../../components/QrCode/QrCode'
import { StepProgress } from '../../components/StepProgress/StepProgress'
import { useFocusOnMount } from '../../lib/useFocusOnMount'
import { CodeInput } from '../codeEntry/CodeInput'
import { CodeSubmitButton } from '../codeEntry/CodeSubmitButton'
import { RecoveryCodes } from './RecoveryCodes'
import { strings } from './strings'
import { useTwoFactorSetup, type TwoFactorSetupOptions } from './useTwoFactorSetup'

export interface TwoFactorSetupFlowProps extends TwoFactorSetupOptions {
  /** The way out for a member, who may leave before the end. */
  back?: AuthFrameProps['back']
}

const STEPS = 3
const { scan, verify } = strings

/** « MJ7T 4QKD … »: typed by hand, a key is read four characters at a time. */
function inGroups(secret: string): string {
  return secret.match(/.{1,4}/g)?.join(' ') ?? secret
}

/** Setting a phone up, the same for a member who chose to, one who changes phones, and an administrator who must. */
export function TwoFactorSetupFlow({ back, ...options }: TwoFactorSetupFlowProps) {
  const flow = useTwoFactorSetup(options)
  const { step, entry } = flow

  if (step.name === 'codes') {
    // No way back any more: leaving now would lose the only sight of the codes.
    return (
      <AuthFrame layout="form">
        <StepProgress step={3} total={STEPS} />
        <RecoveryCodes
          codes={step.codes}
          pending={flow.isFinishing}
          failureText={flow.finishFailure}
          onFinish={flow.finish}
        />
      </AuthFrame>
    )
  }

  if (step.name === 'verify') {
    return (
      <AuthFrame
        layout="form"
        back={back}
        onSubmit={(event) => {
          event.preventDefault()
          flow.verify()
        }}
      >
        <StepProgress step={2} total={STEPS} />
        <h1 className="font-title text-page-title">{verify.title}</h1>
        <p className="text-body text-ink-900">{verify.intro}</p>
        {entry.bannerText && <ErrorBanner message={entry.bannerText} />}
        <CodeInput entry={entry} pending={flow.isVerifying} />
        <CodeSubmitButton entry={entry} pending={flow.isVerifying} />
        <Button
          variant="quiet"
          size="medium"
          fullWidth
          disabled={flow.isVerifying}
          onClick={flow.showCode}
        >
          {verify.back}
        </Button>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame layout="form" back={back}>
      <StepProgress step={1} total={STEPS} />
      <ScanStep {...options.setup} onDone={flow.askForCode} />
    </AuthFrame>
  )
}

function ScanStep({
  otpauthUri,
  secret,
  onDone,
}: {
  otpauthUri: string
  secret: string
  onDone: () => void
}) {
  const titleRef = useFocusOnMount<HTMLHeadingElement>()
  return (
    <>
      <h1 ref={titleRef} tabIndex={-1} className="font-title text-page-title outline-none">
        {scan.title}
      </h1>
      <p className="text-body text-ink-900">{scan.intro}</p>
      <QrCode value={otpauthUri} label={scan.qrCode} />
      <p className="flex flex-col gap-1 text-center">
        <span className="text-detail text-ink-700">{scan.byHand}</span>
        {/* One tap selects the whole key: on the phone that holds the application, it is copied rather than scanned. */}
        <span className="font-code text-body text-ink-900 select-all">{inGroups(secret)}</span>
      </p>
      <Button fullWidth onClick={onDone}>
        {scan.done}
      </Button>
    </>
  )
}
