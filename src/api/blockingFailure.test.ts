import { describe, expect, it } from 'vitest'
import { blockingFailure } from './blockingFailure'
import { ApiRequestError, type ApiFailure } from './failure'

const failed = (failure: ApiFailure, data?: string) => ({
  data,
  error: new ApiRequestError(failure),
})
const problem = { status: 500, detail: undefined }

describe('blockingFailure', () => {
  it('is nothing while nothing has failed', () => {
    expect(blockingFailure({ data: undefined, error: null })).toBeUndefined()
    expect(blockingFailure({ data: 'read', error: null })).toBeUndefined()
  })

  it('is the failure of a first read: there is nothing to show', () => {
    expect(blockingFailure(failed({ kind: 'network' }))).toEqual({ kind: 'network' })
  })

  it.each<ApiFailure>([{ kind: 'network' }, { kind: 'server-error', ...problem }])(
    'leaves what was read on the screen when reading it again fails ($kind)',
    (failure) => {
      expect(blockingFailure(failed(failure, 'read'))).toBeUndefined()
    },
  )

  it.each<ApiFailure>([
    { kind: 'not-found', ...problem },
    { kind: 'forbidden', ...problem, reason: undefined },
  ])('takes it away when the answer says it is gone or no longer theirs ($kind)', (failure) => {
    expect(blockingFailure(failed(failure, 'read'))).toBe(failure)
  })
})
