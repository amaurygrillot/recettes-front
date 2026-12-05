import type { StepView } from '../../../../app/recipeView'
import { classNames } from '../../../../lib/classNames'
import { strings } from '../../strings'

export interface StepPhotosProps {
  /** The number of the step they illustrate. */
  step: number
  photos: StepView['photos']
  /** Faded: their step is not the one in focus. */
  dimmed: boolean
  /** A photo was touched: the viewer opens on it. */
  onOpen: (position: number) => void
}

/**
 * The photos of a step: one is a 4:3 frame under the text, several are a row of thumbnails; a touch opens the
 * photo at the size of the screen.
 */
export function StepPhotos({ step, photos, dimmed, onOpen }: StepPhotosProps) {
  const single = photos.length === 1

  return (
    // Above the button that covers the card, so that a photo keeps its own touch.
    <div className={classNames('relative z-10 flex gap-2.5', dimmed && 'opacity-55')}>
      {photos.map((photo, position) => (
        <button
          key={photo.id}
          type="button"
          aria-label={
            single
              ? strings.photo.zoomOne(step)
              : strings.photo.zoom(position + 1, photos.length, step)
          }
          onClick={() => {
            onOpen(position)
          }}
          className={classNames(
            'aspect-4/3 min-w-0 flex-1 cursor-pointer overflow-hidden border-2 border-ink-900 p-0 focus-visible:outline-offset-3',
            single ? 'rounded-xl' : 'rounded-l',
          )}
        >
          <img
            src={single ? photo.url : photo.thumbnailUrl}
            alt={photo.alt}
            loading="lazy"
            className="size-full object-cover"
          />
        </button>
      ))}
    </div>
  )
}
