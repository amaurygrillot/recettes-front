import { AuthFrame } from '../../../../components/AuthFrame/AuthFrame'
import { Button } from '../../../../components/Button/Button'
import { useFocusOnMount } from '../../../../lib/useFocusOnMount'
import { strings } from '../../strings'

const { lost } = strings

/** No phone and no recovery code left: only an administrator can help, in person. No form on purpose: it would be one more way in. */
export function LostCodes({ onRestart }: { onRestart: () => void }) {
  const titleRef = useFocusOnMount<HTMLHeadingElement>()
  return (
    <AuthFrame layout="form">
      <h1 ref={titleRef} tabIndex={-1} className="font-title text-page-title">
        {lost.title}
      </h1>
      <p className="text-body text-ink-900">{lost.askAnAdministrator}</p>
      <p className="text-body text-ink-900">{lost.then}</p>
      <Button variant="secondary" size="medium" fullWidth onClick={onRestart}>
        {lost.back}
      </Button>
    </AuthFrame>
  )
}
