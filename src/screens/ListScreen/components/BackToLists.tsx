import { paths } from '../../../app/paths'
import { useGoBack } from '../../../app/useGoBack'
import { Button } from '../../../components/Button/Button'
import { IconButton } from '../../../components/IconButton/IconButton'
import { DESKTOP_QUERY } from '../../../lib/breakpoints'
import { useMediaQuery } from '../../../lib/useMediaQuery'
import { strings } from '../strings'

/**
 * The way back of a list's page: a cream round button on a phone and a tablet, « Mes listes » above the
 * title on a desktop. Laid on the photo, the desktop one is a cream button too: no text sits on a picture.
 */
export function BackToLists({ onPhoto = false }: { onPhoto?: boolean }) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const goBack = useGoBack(paths.myLists)

  if (!desktop) {
    return <IconButton label={strings.back} icon="chevron-left" variant="round" onClick={goBack} />
  }
  return (
    <div>
      <Button
        variant={onPhoto ? 'secondary' : 'quiet'}
        size="medium"
        icon="chevron-left"
        aria-label={strings.back}
        onClick={goBack}
      >
        {strings.backDesktop}
      </Button>
    </div>
  )
}
