import { useState } from 'react'
import { classNames } from '../../lib/classNames'
import { Emoji } from '../Emoji/Emoji'
import { Icon } from '../Icon/Icon'
import { Skeleton } from '../Skeleton/Skeleton'

/**
 * The list's own photo: not there, on its way (a square placeholder, never the mosaic first), ready, or
 * failed. The states of the screen's hook, written again here since a component knows no API.
 */
export type TilePhoto =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'ready'; url: string }
  | { status: 'failed' }

/** A picture that cannot be loaded: the butter stripes and a cutlery, never a broken-image icon (R4). */
function BrokenPicture() {
  return (
    <div className="grid size-full place-items-center bg-butter-stripes text-ink-900">
      <Icon name="cutlery" size={28} />
    </div>
  )
}

function Picture({ url, onFailed }: { url: string; onFailed?: () => void }) {
  // The failure is the address's: another picture in the same place starts afresh.
  const [failedUrl, setFailedUrl] = useState<string | undefined>(undefined)
  if (failedUrl === url) return <BrokenPicture />
  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        setFailedUrl(url)
        onFailed?.()
      }}
      className="size-full object-cover"
    />
  )
}

/** One to four recipe photos in the square: all of it, two columns, one large and two small, four equal. */
function Mosaic({ urls }: { urls: readonly string[] }) {
  const [first, second, third, fourth] = urls
  const cell = 'min-h-0 min-w-0 overflow-hidden'
  if (first === undefined) return null
  if (second === undefined) return <Picture url={first} />
  if (third === undefined) {
    return (
      <div className="grid size-full grid-cols-2 gap-0.5 bg-ink-900">
        <div className={cell}>
          <Picture url={first} />
        </div>
        <div className={cell}>
          <Picture url={second} />
        </div>
      </div>
    )
  }
  if (fourth === undefined) {
    return (
      <div className="grid size-full grid-cols-2 grid-rows-2 gap-0.5 bg-ink-900">
        <div className={classNames(cell, 'row-span-2')}>
          <Picture url={first} />
        </div>
        <div className={cell}>
          <Picture url={second} />
        </div>
        <div className={cell}>
          <Picture url={third} />
        </div>
      </div>
    )
  }
  return (
    <div className="grid size-full grid-cols-2 grid-rows-2 gap-0.5 bg-ink-900">
      {[first, second, third, fourth].map((url, position) => (
        <div key={`${position.toString()}:${url}`} className={cell}>
          <Picture url={url} />
        </div>
      ))}
    </div>
  )
}

export interface TileCoverProps {
  photo: TilePhoto
  mosaic: readonly string[]
  emoji: string
  /** The photo could not be displayed: the tile then shows what it shows without one. */
  onPhotoFailed: (url: string) => void
}

/**
 * What fills the tile's square, in this order: the list's own photo (centre-cropped); while that is on its
 * way, a placeholder; failing or absent, the mosaic of its recipes' photos; failing that, the emoji large on
 * Beurre 100. Never a gap and never a broken image. A photo that fails to display falls back like one that fails to load.
 */
export function TileCover({ photo, mosaic, emoji, onPhotoFailed }: TileCoverProps) {
  if (photo.status === 'loading') return <Skeleton className="size-full" />
  if (photo.status === 'ready') {
    return (
      <Picture
        url={photo.url}
        onFailed={() => {
          onPhotoFailed(photo.url)
        }}
      />
    )
  }
  if (mosaic.length > 0) return <Mosaic urls={mosaic} />
  return (
    <div className="grid size-full place-items-center bg-butter-100">
      <Emoji emoji={emoji} size="tile" />
    </div>
  )
}
