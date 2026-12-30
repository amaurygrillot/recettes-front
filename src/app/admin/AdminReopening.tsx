import { useReopenAdmin } from '../../api/adminSession'
import { AuthFrame } from '../../components/AuthFrame/AuthFrame'
import { ErrorBanner } from '../../components/ErrorBanner/ErrorBanner'
import { LinkButton } from '../../components/LinkButton/LinkButton'
import { logger } from '../../lib/logger'
import { CodeInput } from '../codeEntry/CodeInput'
import { CodeSubmitButton } from '../codeEntry/CodeSubmitButton'
import { useCodeEntry } from '../codeEntry/useCodeEntry'
import { paths } from '../paths'
import { strings } from './strings'

/**
 * « Espace admin refermé » (board 88): a code opens it again, on the page that was left. Never a recovery code: the
 * server refuses it here.
 */
export function AdminReopening({ onOpen }: { onOpen: () => void }) {
  const entry = useCodeEntry()
  const reopening = useReopenAdmin()

  function submit(): void {
    if (!entry.ready || reopening.isPending) return
    reopening.mutate(entry.code, {
      onSuccess: () => {
        logger.info('The administration is open again')
        onOpen()
      },
      onError: ({ failure }) => {
        // The second factor was turned off meanwhile: there is no such session any more, nothing to open.
        if (failure.kind === 'conflict' && failure.reason === 'two-factor-not-active') onOpen()
        else entry.refuse(failure)
      },
    })
  }

  return (
    <AuthFrame
      layout="form"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <h1 className="font-title text-page-title">{strings.reopening.title}</h1>
      <p className="text-body text-ink-900">{strings.reopening.text}</p>
      {entry.bannerText && <ErrorBanner message={entry.bannerText} />}
      <CodeInput entry={entry} pending={reopening.isPending} />
      <CodeSubmitButton entry={entry} pending={reopening.isPending} />
      <LinkButton to={paths.home} variant="quiet" size="medium" fullWidth>
        {strings.reopening.leave}
      </LinkButton>
    </AuthFrame>
  )
}
