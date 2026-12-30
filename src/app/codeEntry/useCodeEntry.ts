import { useState } from 'react'
import type { ApiFailure } from '../../api/failure'
import { CODE_LENGTH } from '../../components/CodeField/nextCode'
import { useCountdown } from '../../lib/useCountdown'
import { failureMessage } from '../failureMessage'
import { strings } from './strings'

/** A code of the application (six digits), or one of the ten put aside when it was set up. */
export type CodeKind = 'application' | 'recovery'

/** « 7f3k-92mq »: the server takes it with or without its dash, in either case. */
const RECOVERY_CODE_LENGTH = 8

const REFUSED: Record<CodeKind, string> = {
  application: strings.refused,
  recovery: strings.recoveryRefused,
}

function isComplete(kind: CodeKind, code: string): boolean {
  if (kind === 'application') return code.length === CODE_LENGTH
  return code.replace(/[\s-]/g, '').length >= RECOVERY_CODE_LENGTH
}

export interface CodeEntry {
  kind: CodeKind
  code: string
  setCode: (code: string) => void
  /** The other kind of code, from an empty field. */
  switchKind: () => void
  /** Long enough to be sent, and the server is not asking to wait. */
  ready: boolean
  /** Said under the field: this very code was refused. */
  fieldError: string | undefined
  /** Said above it: too many tries, no connection, anything that is not the code's fault. */
  bannerText: string | undefined
  /** The seconds the server asks to wait before the next try; 0 when it does not. */
  waiting: number
  /** What the server answered instead of accepting the code. */
  refuse: (failure: ApiFailure) => void
}

/** This very code was refused: wrong, or already used. */
export function isCodeRefused(failure: ApiFailure): boolean {
  return (
    (failure.kind === 'unauthorized' || failure.kind === 'forbidden') &&
    failure.reason === 'two-factor-code-invalid'
  )
}

/** The typing of a code and what its refusals mean, the same wherever a code is asked for. */
export function useCodeEntry(): CodeEntry {
  const [kind, setKind] = useState<CodeKind>('application')
  const [code, setCode] = useState('')
  const [failure, setFailure] = useState<ApiFailure>()
  const { remaining: waiting, start: wait } = useCountdown()

  const refusedCode = failure !== undefined && isCodeRefused(failure)
  // Once the wait is over, the sentence that asked for it is no longer true.
  const waitIsOver =
    failure?.kind === 'rate-limited' && failure.retryAfterSeconds !== undefined && waiting === 0

  function bannerText(): string | undefined {
    if (failure === undefined || refusedCode || waitIsOver) return undefined
    if (failure.kind === 'rate-limited') return strings.tooManyTries(failure.retryAfterSeconds)
    return failureMessage(failure)
  }

  function startAgain(): void {
    setCode('')
    setFailure(undefined)
  }

  return {
    kind,
    code,
    setCode: (typed) => {
      setCode(typed)
      if (refusedCode) setFailure(undefined)
    },
    switchKind: () => {
      setKind(kind === 'application' ? 'recovery' : 'application')
      // Too many tries counts for both kinds: the wait and its sentence stay.
      if (waiting === 0) startAgain()
      else setCode('')
    },
    ready: isComplete(kind, code) && waiting === 0,
    fieldError: refusedCode ? REFUSED[kind] : undefined,
    bannerText: bannerText(),
    waiting,
    refuse: (refusal) => {
      setFailure(refusal)
      if (refusal.kind !== 'rate-limited') return
      setCode('')
      wait(refusal.retryAfterSeconds ?? 0)
    },
  }
}
