import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { requestFailureOf, type ApiFailure } from '../../api/failure'
import {
  readListNow,
  rereadLists,
  useListCover,
  useRemoveListCover,
  useSetListCover,
  type RecipeList,
} from '../../api/lists'
import { logger } from '../../lib/logger'
import { useObjectUrl } from '../../lib/useObjectUrl'
import { problemFromFailure, problemWithFile, type UploadProblem } from '../photos/photoFiles'
import { usePhotoUploads } from '../photos/usePhotoUploads'

export interface ListPhotoOptions {
  /** The list whose photo it is; nothing while the list is not made yet. */
  list: RecipeList | undefined
  /** The photo of the list just made was stored. */
  onNewListStored: (list: RecipeList) => void
  /** It was refused, for anything but a lost session or a gone list. */
  onNewListRefused: (list: RecipeList, failure: ApiFailure, file: File) => void
  /** The list was found gone. */
  onGone: () => void
}

/** A refused session is the one thing the form has to remember about its photo. */
export type RefusedBySession = 'upload' | 'removal'

/** Whether the server may hold something else than what is shown: then the list is read again. */
const mayHaveChanged = (failure: ApiFailure) =>
  failure.kind === 'network' || failure.kind === 'server-error'

/**
 * The photo of the list form. Before the list exists, the file chosen waits in the page; for a list that
 * exists it is sent at once, and removed after a confirmation. Giving a send up, a lost connection or a
 * broken server make the list be read again, so that what is shown is what the server holds. A file is
 * checked before anything is sent, and a refused one is not kept.
 */
export function useListPhoto({
  list,
  onNewListStored,
  onNewListRefused,
  onGone,
}: ListPhotoOptions) {
  const queryClient = useQueryClient()
  const setCover = useSetListCover()
  const removeCover = useRemoveListCover()
  const listId = useRef(list?.id)
  useEffect(() => {
    if (list !== undefined) listId.current = list.id
  }, [list])
  const sent = useRef<File | undefined>(undefined)
  /** The list just made, while the send is the one that follows its creation. */
  const newList = useRef<RecipeList | undefined>(undefined)
  const [chosen, setChosen] = useState<File | undefined>(undefined)
  const [checked, setChecked] = useState<UploadProblem | undefined>(undefined)
  const [saved, setSaved] = useState(false)
  /** A refused send is being read about: the field still counts as sending. */
  const [settling, setSettling] = useState(false)
  const left = useRef(false)
  useEffect(() => {
    left.current = false
    return () => {
      left.current = true
    }
  }, [])
  const [removal, setRemoval] = useState<
    'asking' | 'sending' | { failed: UploadProblem } | undefined
  >(undefined)
  const [refusedBySession, setRefusedBySession] = useState<RefusedBySession | undefined>(undefined)

  async function reread(id: string): Promise<RecipeList | undefined> {
    const read = await readListNow(queryClient, id)
    rereadLists(queryClient)
    return read
  }

  const uploads = usePhotoUploads<RecipeList>({
    send: (file, signal) => {
      sent.current = file
      return setCover.mutateAsync({ listId: listId.current ?? '', file, signal })
    },
    onStored: (stored) => {
      setSaved(true)
      setChosen(undefined)
      if (newList.current !== undefined) onNewListStored(stored)
    },
    onRefused: (failure) => {
      if (failure.kind === 'unauthorized') {
        setRefusedBySession('upload')
        return
      }
      if (failure.kind === 'not-found') {
        // The list is gone: the form says so, and the photo says nothing more.
        dropUploads()
        onGone()
        return
      }
      void settleRefused(failure)
    },
  })

  /** A refused send: what the server holds is read first, since a send that seemed lost may have arrived. */
  async function settleRefused(failure: ApiFailure) {
    const id = listId.current
    let read: RecipeList | undefined
    if (mayHaveChanged(failure) && id !== undefined) {
      setSettling(true)
      read = await reread(id)
      setSettling(false)
    }
    const made = newList.current
    // Left meanwhile: nothing takes the member back.
    if (left.current || made === undefined || sent.current === undefined) return
    if (read !== undefined && read.coverVersion !== null) onNewListStored(read)
    else onNewListRefused(made, failure, sent.current)
  }

  const dropUploads = () => {
    uploads.pending.forEach(({ id }) => {
      uploads.dismiss(id)
    })
  }

  const cover = useListCover(list ?? { id: '', coverVersion: null }, 'thumbnail')
  const chosenUrl = useObjectUrl(chosen)
  const sending = settling || uploads.pending.some((picture) => picture.problem === undefined)
  const refused = settling
    ? undefined
    : uploads.pending.find((picture) => picture.problem !== undefined)

  function preview() {
    if (chosen !== undefined) {
      return chosenUrl === undefined
        ? ({ status: 'loading' } as const)
        : ({ status: 'ready', url: chosenUrl } as const)
    }
    // A photo that cannot be fetched is shown as none: the field offers to give one.
    return cover.status === 'failed' ? ({ status: 'none' } as const) : cover
  }

  return {
    preview: preview(),
    chosen,
    sending,
    saved,
    /** The file refused before sending, or by the server. */
    problem: checked ?? refused?.problem,
    removal,
    refusedBySession,
    choose: (files: readonly File[]) => {
      const [file] = files
      if (file === undefined) return
      dropUploads()
      setSaved(false)
      setRemoval(undefined)
      const problem = problemWithFile(file)
      setChecked(problem)
      if (problem !== undefined) {
        logger.info('A photo was refused before being sent', { reason: problem.kind })
        setChosen(undefined)
        return
      }
      if (list === undefined) setChosen(file)
      else uploads.add([file])
    },
    /** The list was just made: the photo that waited goes. */
    sendFor: (made: RecipeList) => {
      if (chosen === undefined) return
      listId.current = made.id
      newList.current = made
      uploads.add([chosen])
    },
    retry: () => {
      if (typeof removal === 'object') void remove()
      else if (refused !== undefined) uploads.retry(refused.id)
    },
    /** Gives the send up, and answers the list as the server then holds it. */
    cancel: async (): Promise<RecipeList | undefined> => {
      logger.info('The send of a list photo was given up')
      dropUploads()
      setSettling(false)
      setChosen(undefined)
      newList.current = undefined
      const id = listId.current
      return id === undefined ? undefined : reread(id)
    },
    /** The photo is now known to be there (a given up send that had arrived). */
    arrived: () => {
      setSaved(true)
      setChosen(undefined)
    },
    askRemoval: () => {
      // Not sent yet: it simply goes.
      if (list === undefined) setChosen(undefined)
      else setRemoval('asking')
      setChecked(undefined)
    },
    keep: () => {
      setRemoval(undefined)
    },
    remove,
  }

  async function remove(): Promise<void> {
    const id = listId.current
    if (id === undefined) return
    setRemoval('sending')
    setSaved(false)
    try {
      await removeCover.mutateAsync(id)
      setRemoval(undefined)
    } catch (error) {
      const failure = requestFailureOf(error)
      setRemoval(undefined)
      if (failure.kind === 'unauthorized') {
        setRefusedBySession('removal')
      } else if (failure.kind === 'not-found') {
        onGone()
      } else {
        logger.warn('The photo of a list could not be removed', { kind: failure.kind })
        const read = mayHaveChanged(failure) ? await reread(id) : undefined
        // A removal that seemed lost may have arrived: then there is nothing to say.
        if (read?.coverVersion !== null) setRemoval({ failed: problemFromFailure(failure) })
      }
    }
  }
}

export type ListPhoto = ReturnType<typeof useListPhoto>
