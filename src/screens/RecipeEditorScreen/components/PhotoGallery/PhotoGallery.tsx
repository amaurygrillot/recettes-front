import { useState } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ApiRequestError } from '../../../../api/failure'
import { uploadMedia } from '../../../../api/media'
import { ACCEPT } from '../../../../app/photos/photoFiles'
import { strings as photoStrings } from '../../../../app/photos/strings'
import { usePhotoUploads } from '../../../../app/photos/usePhotoUploads'
import { usePhotoPicker } from '../../../../components/PhotoPicker/usePhotoPicker'
import type { EditorValues, PhotoListName } from '../../editorModel'
import { strings } from '../../strings'
import { useFollowedMove } from '../../useFollowedMove'
import { useReorder } from '../../useReorder'
import { useUploadTracker } from '../../uploadTracker'
import { AddPhotoSheet, AddPhotoTile, EmptyPhotos } from '../AddPhoto/AddPhoto'
import { Item, ItemList } from '../ItemList/ItemList'
import { PhotoProblemTile, SendingPhotoTile } from '../PendingPhotoTile/PendingPhotoTile'
import { PhotoTile } from '../PhotoTile/PhotoTile'
import { PhotoAltText } from './PhotoAltText'

const { photos } = strings

/** A recipe's picture is a media: the form holds its id. */
async function sendMedia(file: File, signal: AbortSignal): Promise<string> {
  const media = await uploadMedia(file, signal)
  if (media.id === undefined) {
    throw new ApiRequestError({ kind: 'unexpected', status: undefined, detail: undefined })
  }
  return media.id
}

export interface PhotoGalleryProps {
  name: PhotoListName
  /** The cover is a grid whose first photo is the cover; a step's photos are a row that scrolls. */
  variant: 'cover' | 'step'
}

/**
 * The photos of a list, each with its description, and the way to add more. Pictures are sent when
 * they are chosen and are in the recipe only once saved; they can be moved with their two arrows or
 * removed; a picture that could not be sent stays in its place with its reason until it is sent
 * again or given up.
 */
export function PhotoGallery({ name, variant }: PhotoGalleryProps) {
  const { control } = useFormContext<EditorValues>()
  const { fields, append, remove, move } = useFieldArray({ control, name })
  const tracker = useUploadTracker()
  const uploads = usePhotoUploads({
    send: sendMedia,
    onStored: (mediaId) => {
      append({ mediaId, altText: '' })
    },
    begin: tracker.begin,
  })
  const { pick, inputs } = usePhotoPicker(uploads.add, {
    accept: ACCEPT,
    multiple: true,
    labels: { camera: photoStrings.cameraInput, gallery: photoStrings.galleryInput },
  })
  const [choosing, setChoosing] = useState(false)
  const { moveItem, announcement } = useReorder({
    count: fields.length,
    move,
    announce: photos.moved,
  })

  const { ref: list, follow } = useFollowedMove(fields)

  const total = fields.length
  const cover = variant === 'cover'

  return (
    <div ref={list} className="flex flex-col gap-3">
      {inputs}
      {cover && total === 0 && uploads.pending.length === 0 ? (
        <EmptyPhotos pick={pick} coverNote />
      ) : (
        <ItemList layout={cover ? 'grid' : 'row'}>
          {fields.map((field, index) => (
            <Item key={field.id} id={field.id}>
              <PhotoTile
                position={index + 1}
                total={total}
                mediaId={field.mediaId}
                cover={cover && index === 0}
                canMoveBack={index > 0}
                canMoveForward={index < total - 1}
                onMove={(direction) => {
                  follow(field.id, direction === -1 ? 'back' : 'forward')
                  moveItem(index, index + direction)
                }}
                onRemove={() => {
                  remove(index)
                }}
              >
                <PhotoAltText name={name} index={index} />
              </PhotoTile>
            </Item>
          ))}
          {uploads.pending.map((picture) => (
            <li key={picture.id} className="flex min-w-0 flex-col *:flex-1">
              {picture.problem === undefined ? (
                <SendingPhotoTile
                  onCancel={() => {
                    uploads.dismiss(picture.id)
                  }}
                />
              ) : (
                <PhotoProblemTile
                  problem={picture.problem}
                  onRetry={() => {
                    uploads.retry(picture.id)
                  }}
                  onGiveUp={() => {
                    uploads.dismiss(picture.id)
                  }}
                />
              )}
            </li>
          ))}
          <li className="flex min-w-0 flex-col *:flex-1">
            <AddPhotoTile
              onClick={() => {
                setChoosing(true)
              }}
            />
          </li>
        </ItemList>
      )}
      <AddPhotoSheet
        open={choosing}
        onClose={() => {
          setChoosing(false)
        }}
        pick={pick}
      />
      {cover && total > 1 && <p className="text-detail text-ink-800">{photos.reorderHint}</p>}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
