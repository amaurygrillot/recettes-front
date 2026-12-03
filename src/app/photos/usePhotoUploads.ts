import { useEffect, useRef, useState } from 'react'
import { ApiRequestError, type ApiFailure } from '../../api/failure'
import { logger } from '../../lib/logger'
import { problemFromFailure, problemWithFile, type UploadProblem } from './photoFiles'

const UNEXPECTED: ApiFailure = { kind: 'unexpected', status: undefined, detail: undefined }

function failureOf(error: unknown): ApiFailure {
  return error instanceof ApiRequestError ? error.failure : UNEXPECTED
}

/** A picture that is not stored yet: on its way, or refused (and then it says why). */
export interface PendingPhoto {
  id: number
  file: File
  problem: UploadProblem | undefined
}

export interface PhotoUploads {
  pending: readonly PendingPhoto[]
  /** Sends the chosen files, one after the other, in the order they were chosen. */
  add: (files: readonly File[]) => void
  /** Sends a refused picture again. */
  retry: (id: number) => void
  /** Gives a picture up: stops it when it is on its way, forgets it when it was refused. */
  dismiss: (id: number) => void
}

export interface PhotoUploadsOptions<Stored> {
  /** Sends one file, ended by the signal. */
  send: (file: File, signal: AbortSignal) => Promise<Stored>
  onStored: (stored: Stored) => void
  /** A send starts; what it answers says it is over (to count what is on its way). */
  begin?: () => () => void
  /** A send was refused: told the failure, after the picture has taken it. */
  onRefused?: (failure: ApiFailure) => void
}

/**
 * Pictures being sent: each is checked, sent (one at a time, so that the order is the order they were
 * chosen in), and handed to `onStored` once the back end has it. A refused picture stays with its reason
 * until it is sent again or given up. Leaving the page gives them all up.
 */
export function usePhotoUploads<Stored>(options: PhotoUploadsOptions<Stored>): PhotoUploads {
  const [pending, setPending] = useState<readonly PendingPhoto[]>([])
  const nextId = useRef(0)
  const controllers = useRef(new Map<number, AbortController>())
  const queue = useRef<Promise<void>>(Promise.resolve())
  // The latest handlers: a picture can arrive after what it was added to has changed.
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  })

  useEffect(() => {
    const running = controllers.current
    return () => {
      for (const controller of running.values()) controller.abort()
    }
  }, [])

  function fail(id: number, problem: UploadProblem): void {
    setPending((current) => current.map((item) => (item.id === id ? { ...item, problem } : item)))
  }

  function send(id: number, file: File): void {
    const controller = new AbortController()
    controllers.current.set(id, controller)
    const release = latest.current.begin?.()
    // A function, so that what was true before an await is not taken for what is true after it.
    const givenUp = () => controller.signal.aborted

    const upload = async (): Promise<void> => {
      try {
        // Given up while it waited for the pictures before it.
        if (givenUp()) return
        const stored = await latest.current.send(file, controller.signal)
        if (givenUp()) return
        latest.current.onStored(stored)
        setPending((current) => current.filter((item) => item.id !== id))
      } catch (error) {
        if (givenUp()) return
        const failure = failureOf(error)
        logger.warn('A picture was not stored', { kind: failure.kind })
        fail(id, problemFromFailure(failure))
        latest.current.onRefused?.(failure)
      } finally {
        controllers.current.delete(id)
        release?.()
      }
    }
    queue.current = queue.current.then(upload)
  }

  return {
    pending,
    add: (files) => {
      const added = files.map((file): PendingPhoto => {
        nextId.current += 1
        return { id: nextId.current, file, problem: problemWithFile(file) }
      })
      setPending((current) => [...current, ...added])
      for (const { id, file, problem } of added) if (problem === undefined) send(id, file)
    },
    retry: (id) => {
      const picture = pending.find((item) => item.id === id)
      if (picture === undefined) return
      setPending((current) =>
        current.map((item) => (item.id === id ? { ...item, problem: undefined } : item)),
      )
      send(id, picture.file)
    },
    dismiss: (id) => {
      controllers.current.get(id)?.abort()
      controllers.current.delete(id)
      setPending((current) => current.filter((item) => item.id !== id))
    },
  }
}
