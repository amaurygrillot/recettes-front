import { useEffect, useRef, useState } from 'react'
import { useMember } from '../useMember'
import { useToasts } from '../useToasts'
import { clearFormResume, readFormResume, type FormScope } from './formResume'
import { strings } from './strings'

interface OpenForm {
  /** What a lost session kept, when the form was reopened for it. */
  resumed: { name: string; emoji: string } | undefined
}

/**
 * Whether the list form of a screen is open. It opens on its own when the member comes back from a lost
 * session that left a form for this screen, with what was typed, and says so (« Reconnecté. Ta liste est gardée. »).
 */
export function useListFormState(scope: FormScope) {
  const member = useMember()
  const toasts = useToasts()
  const userId = member?.userId
  const [form, setForm] = useState<OpenForm | undefined>(() => {
    const kept = userId === undefined ? undefined : readFormResume(userId, scope)
    return kept === undefined ? undefined : { resumed: { name: kept.name, emoji: kept.emoji } }
  })
  const announced = useRef(false)

  useEffect(() => {
    if (form?.resumed === undefined || announced.current || userId === undefined) return
    announced.current = true
    clearFormResume(userId)
    toasts.success(strings.resumed)
  }, [form, userId, toasts])

  return {
    form,
    open: () => {
      setForm({ resumed: undefined })
    },
    close: () => {
      setForm(undefined)
    },
  }
}
