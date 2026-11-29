import { useState } from 'react'
import { Link } from 'react-router'
import { formatRecipeCount } from '../../lib/formatRecipeCount'
import { Emoji } from '../Emoji/Emoji'
import { TileCover, type TilePhoto } from './TileCover'
import { strings } from './strings'

export interface ListTileProps {
  /** The list's page. */
  to: string
  name: string
  emoji: string
  recipeCount: number
  /** The list's own photo, which comes before everything else. */
  photo: TilePhoto
  /** The thumbnails of up to four of its recipes, newest first: what shows without a photo of its own. */
  mosaic: readonly string[]
}

/**
 * A list of « Mes listes »: a square cover (its own photo, else the mosaic of its recipes, else its
 * emoji large), its name on two lines at most and its count. One link with one name, « Noël, 12 recettes »;
 * the emoji and the pictures are decoration. Nothing else: a list is private, so no date, no owner, no heart.
 */
export function ListTile({ to, name, emoji, recipeCount, photo, mosaic }: ListTileProps) {
  // A photo that cannot be displayed is shown as a list without one, badge included.
  const [undisplayable, setUndisplayable] = useState<string | undefined>(undefined)
  const shown: TilePhoto =
    photo.status === 'ready' && photo.url === undisplayable ? { status: 'failed' } : photo

  return (
    <Link
      to={to}
      aria-label={strings.label(name, formatRecipeCount(recipeCount))}
      className="group flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink-900 bg-paper-50 shadow-card focus-visible:outline-offset-4 active:translate-y-0.5 active:bg-butter-100"
    >
      <div className="relative aspect-square border-b-2 border-ink-900">
        <TileCover photo={shown} mosaic={mosaic} emoji={emoji} onPhotoFailed={setUndisplayable} />
        <TileBadge
          visible={shown.status === 'loading' || shown.status === 'ready' || mosaic.length > 0}
          emoji={emoji}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 pt-2.5 pb-3">
        <span
          aria-hidden="true"
          className="line-clamp-2 text-label leading-6 font-bold [overflow-wrap:anywhere] hyphens-auto text-ink-900"
        >
          {name}
        </span>
        <span aria-hidden="true" className="text-detail text-ink-700">
          {formatRecipeCount(recipeCount)}
        </span>
      </div>
    </Link>
  )
}

/** The 48 px disc with the list's emoji that overlaps the bottom-left corner of a photo or a mosaic. */
function TileBadge({ visible, emoji }: { visible: boolean; emoji: string }) {
  if (!visible) return null
  return (
    <span className="absolute -bottom-3 left-2.5 grid size-12 place-items-center rounded-full border-2 border-ink-900 bg-butter-100">
      <Emoji emoji={emoji} size="badge" />
    </span>
  )
}
