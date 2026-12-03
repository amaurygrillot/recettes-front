import { useRef, type ChangeEvent, type ReactNode } from 'react'
import { COARSE_POINTER_QUERY } from '../../lib/breakpoints'
import { useMediaQuery } from '../../lib/useMediaQuery'

export interface PhotoPick {
  /** Opens the camera of the phone; nothing where there is none to open (a mouse and a keyboard). */
  takePhoto: (() => void) | undefined
  /** Opens the gallery. */
  chooseFromGallery: () => void
}

export interface PhotoPickerOptions {
  /** The file types the inputs offer. */
  accept: string
  /** Whether several pictures can be chosen at once from the gallery. */
  multiple: boolean
  /** The accessible names of the two inputs. */
  labels: { camera: string; gallery: string }
}

/**
 * The two file choosers behind « Prendre une photo » and « Galerie ». A browser can only open one
 * from a real input, which has to stay on the page until the file is handed over: `inputs` goes
 * where it will not be removed (not in a sheet that closes as soon as a choice is made). The camera is
 * offered to a coarse pointer (a finger), whatever the width of the screen.
 */
export function usePhotoPicker(
  onFiles: (files: readonly File[]) => void,
  { accept, multiple, labels }: PhotoPickerOptions,
): { pick: PhotoPick; inputs: ReactNode } {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const touch = useMediaQuery(COARSE_POINTER_QUERY)

  function handOver(event: ChangeEvent<HTMLInputElement>): void {
    const files = Array.from(event.target.files ?? [])
    // Emptied, so that choosing the same picture again (after removing it) is heard.
    event.target.value = ''
    if (files.length > 0) onFiles(files)
  }

  const shared = { type: 'file', accept, tabIndex: -1, className: 'hidden', onChange: handOver }

  return {
    pick: {
      takePhoto: touch ? () => camera.current?.click() : undefined,
      chooseFromGallery: () => gallery.current?.click(),
    },
    inputs: (
      <>
        <input {...shared} ref={camera} aria-label={labels.camera} capture="environment" />
        <input {...shared} ref={gallery} aria-label={labels.gallery} multiple={multiple} />
      </>
    ),
  }
}
