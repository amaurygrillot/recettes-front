import { useState, type ReactNode } from 'react'
import { mediaUrl, useHiddenPictures } from '../../../../api/media'
import { classNames } from '../../../../lib/classNames'
import { Icon } from '../../../../components/Icon/Icon'
import { strings } from '../../strings'
import { GestureButton } from '../GestureButton/GestureButton'

export interface PhotoTileProps {
  /** Counted from 1. */
  position: number
  total: number
  mediaId: string
  /** The first photo of the recipe's cover: told apart by its yellow label. */
  cover: boolean
  /** Where the arrows of this photo lead, which is nowhere at either end. */
  canMoveBack: boolean
  canMoveForward: boolean
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
  /** The field of its description. */
  children: ReactNode
}

/** A picture of the recipe. The public read is refused when the recipe is hidden: it is then read with the token. */
function StoredPhoto({ mediaId }: { mediaId: string }) {
  const [refused, setRefused] = useState(false)
  const { urlOf } = useHiddenPictures(refused ? [{ id: mediaId, variant: 'thumbnail' }] : [])
  const url = refused ? urlOf(mediaId, 'thumbnail') : mediaUrl(mediaId, 'thumbnail')
  if (url === undefined) return null
  return (
    <img
      src={url}
      alt=""
      className="size-full object-cover"
      onError={() => {
        setRefused(true)
      }}
    />
  )
}

/**
 * One photo of a list (the cover, or a step): the picture in the 4:3 frame of the recipe page, what it
 * is called (« Couverture », « Photo 2 »), how to remove it and the two arrows that move it, and under
 * it the field of its description. A photo only leaves the form when the recipe is saved: removing it
 * here deletes nothing.
 */
export function PhotoTile({
  position,
  total,
  mediaId,
  cover,
  canMoveBack,
  canMoveForward,
  onMove,
  onRemove,
  children,
}: PhotoTileProps) {
  const { photos } = strings
  return (
    <div
      role="group"
      aria-label={photos.group(position, total)}
      className={classNames(
        'flex flex-col overflow-hidden rounded-l border-2 border-ink-900 bg-paper-50',
        cover && 'shadow-stamp',
      )}
    >
      <div className="relative aspect-4/3 border-b-2 border-ink-900 bg-paper-200">
        <StoredPhoto mediaId={mediaId} />
        <span
          className={classNames(
            'absolute top-2 left-2 inline-flex h-8 items-center rounded-pill border-2 border-ink-900 px-2.5 text-detail font-bold',
            cover ? 'bg-butter-300 text-ink-900' : 'bg-ink-900 text-paper-50',
          )}
        >
          {cover ? photos.cover : photos.photo(position)}
        </span>
        <button
          type="button"
          aria-label={photos.remove(position)}
          onClick={onRemove}
          className="absolute top-1.5 right-1.5 grid size-11 cursor-pointer place-items-center rounded-full border-2 border-ink-900 bg-paper-50 text-ink-900 enabled:active:bg-butter-200"
        >
          <Icon name="close" size={22} strokeWidth={2.6} />
        </button>
      </div>
      <div className="flex flex-col gap-2.5 px-2 pt-2 pb-3">
        <div className="flex items-center gap-1.5">
          <GestureButton
            label={photos.moveLeft(position)}
            icon="chevron-left"
            data-move="back"
            disabled={!canMoveBack}
            onClick={() => {
              onMove(-1)
            }}
          />
          <GestureButton
            label={photos.moveRight(position)}
            icon="chevron-right"
            data-move="forward"
            disabled={!canMoveForward}
            onClick={() => {
              onMove(1)
            }}
          />
        </div>
        {children}
      </div>
    </div>
  )
}
