import { z } from '../../lib/zod'
import { memberKey } from '../../lib/memberStorage'

/**
 * What a member left in the list form when their session ended: the form reopens, with the name and the
 * emoji as they were, once they are back (L25 n° 15). A photo is never kept: a file of 8 MB has no place in
 * the draft, and the person chooses it again. It belongs to the member, like every draft.
 */
const resumeSchema = z.object({
  kind: z.enum(['create', 'edit']),
  listId: z.string().optional(),
  name: z.string(),
  emoji: z.string(),
  /** What the session ended on, about the photo: the file itself is never kept. */
  photo: z.enum(['lost', 'created', 'upload', 'removal']).optional(),
})

export type FormResume = z.infer<typeof resumeSchema>

/** Which form a screen can reopen: the new list's, or the one of the list it shows. */
export type FormScope = { kind: 'create' } | { kind: 'edit'; listId: string }

const WHAT = 'list-form'

export function saveFormResume(userId: string, resume: FormResume): void {
  try {
    window.localStorage.setItem(memberKey(userId, WHAT), JSON.stringify(resume))
  } catch {
    // Without storage the form simply is not reopened: the name was typed, and can be again.
  }
}

/**
 * The form to reopen for this screen, if the member left one. Reading changes nothing (a render can run
 * twice): the screen that takes it up calls `clearFormResume`.
 */
export function readFormResume(userId: string, scope: FormScope): FormResume | undefined {
  try {
    const stored = window.localStorage.getItem(memberKey(userId, WHAT))
    if (stored === null) return undefined
    const parsed = resumeSchema.safeParse(JSON.parse(stored))
    if (!parsed.success) return undefined
    const resume = parsed.data
    const wanted =
      scope.kind === 'create'
        ? resume.kind === 'create'
        : resume.kind === 'edit' && resume.listId === scope.listId
    return wanted ? resume : undefined
  } catch {
    return undefined
  }
}

export function clearFormResume(userId: string): void {
  try {
    window.localStorage.removeItem(memberKey(userId, WHAT))
  } catch {
    // Nothing was kept.
  }
}
