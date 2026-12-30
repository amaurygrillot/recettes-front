import { useState } from 'react'
import { mediaUrl, useHiddenPictures } from '../../../api/media'
import { useListCover, type RecipeList } from '../../../api/lists'
import { paths } from '../../../app/paths'
import { ListTile } from '../../../components/ListTile/ListTile'

/**
 * One tile of « Mes listes », with what the screen resolves for it: the thumbnails of its recipes (public
 * pictures, except those of a hidden recipe: refused, they are read with the token), and its own photo, which is private and arrives after the tile (a placeholder in its place).
 */
export function ListTileLink({ list }: { list: RecipeList }) {
  const photo = useListCover(list, 'thumbnail')
  const [refused, setRefused] = useState<readonly string[]>([])
  const { urlOf } = useHiddenPictures(refused.map((id) => ({ id, variant: 'thumbnail' })))
  return (
    <ListTile
      to={paths.list(list.id)}
      name={list.name}
      emoji={list.emoji}
      recipeCount={list.recipeCount}
      photo={photo}
      mosaic={list.recipeCoverMediaIds.map((id) =>
        refused.includes(id)
          ? { url: urlOf(id, 'thumbnail') }
          : {
              url: mediaUrl(id, 'thumbnail'),
              onFailed: () => {
                setRefused((ids) => [...ids, id])
              },
            },
      )}
    />
  )
}
