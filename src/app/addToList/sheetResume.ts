import { z } from '../../lib/zod'
import { memberKey } from '../../lib/memberStorage'

/**
 * What reopens « Ajouter à une liste » once the member is back from a lost session (L17): the page and the
 * recipe, whether a box was refused (it is not sent again), and what was typed on the form. It belongs to
 * the member, and lives as long as the tab.
 */
const resumeSchema = z.object({
  /** The page the sheet was open on: it reopens there only. */
  path: z.string(),
  recipeId: z.string(),
  title: z.string(),
  refused: z.boolean(),
  form: z.object({ name: z.string(), emoji: z.string() }).optional(),
})

export type SheetResume = z.infer<typeof resumeSchema>

const WHAT = 'add-to-list'

export function saveSheetResume(userId: string, resume: SheetResume): void {
  try {
    window.sessionStorage.setItem(memberKey(userId, WHAT), JSON.stringify(resume))
  } catch {
    // Without storage the sheet simply is not reopened.
  }
}

/** Reading changes nothing (a render can run twice): who takes it up calls `clearSheetResume`. */
export function readSheetResume(userId: string): SheetResume | undefined {
  try {
    const stored = window.sessionStorage.getItem(memberKey(userId, WHAT))
    if (stored === null) return undefined
    return resumeSchema.safeParse(JSON.parse(stored)).data
  } catch {
    return undefined
  }
}

export function clearSheetResume(userId: string): void {
  try {
    window.sessionStorage.removeItem(memberKey(userId, WHAT))
  } catch {
    // Nothing was kept.
  }
}
