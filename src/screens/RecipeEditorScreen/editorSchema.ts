import { z } from '../../lib/zod'
import { readQuantity } from './quantity'
import { strings } from './strings'

/** The limits of the contract (`CreateRecipeRequest`): mirrored here for an early answer. */
export const LIMITS = {
  title: 200,
  groupTitle: 200,
  note: 200,
  altText: 500,
  ingredientName: 100,
  yieldLabel: 30,
  // How many of each a recipe may hold, and the HTML of a rich text: out of reach of normal use,
  // mirrored from the contract (SEC-015) so that the editor says it before the server's `400`.
  steps: 100,
  groups: 20,
  linesPerGroup: 50,
  photos: 10,
  photosPerStep: 10,
  categories: 20,
  tags: 30,
  richText: 20_000,
} as const

/** A rich text the back end takes: its HTML, tags included, is what is measured. */
const richTextSchema = z.string().max(LIMITS.richText, strings.errors.textTooLong)

const choiceSchema = z.object({ id: z.string().min(1), label: z.string() })

const photoSchema = z.object({
  mediaId: z.string().min(1),
  altText: z.string().max(LIMITS.altText, strings.errors.altTextTooLong),
})

const lineSchema = z.object({
  ingredient: choiceSchema.nullable().refine((chosen) => chosen !== null, {
    error: strings.errors.ingredientRequired,
  }),
  quantity: z.string().superRefine((typed, context) => {
    const reading = readQuantity(typed)
    if (reading.kind === 'negative') {
      context.addIssue({ code: 'custom', message: strings.errors.quantityNegative })
    } else if (reading.kind === 'invalid') {
      context.addIssue({ code: 'custom', message: strings.errors.quantityInvalid })
    }
  }),
  unitId: z.string(),
  note: z.string().max(LIMITS.note, strings.errors.noteTooLong),
})

const groupSchema = z.object({
  title: z.string().max(LIMITS.groupTitle, strings.errors.groupTitleTooLong),
  lines: z
    .array(lineSchema)
    .min(1, strings.errors.groupEmpty)
    .max(LIMITS.linesPerGroup, strings.errors.tooManyLines),
})

const stepSchema = z.object({
  html: richTextSchema.refine((html) => html.trim() !== '', { error: strings.errors.stepEmpty }),
  photos: z.array(photoSchema).max(LIMITS.photosPerStep, strings.errors.tooManyStepPhotos),
})

/** Nothing, or a whole number from 1 to 999: what the contract takes. */
function isYieldQuantity(typed: string): boolean {
  const written = typed.trim()
  return written === '' || (/^\d{1,3}$/.test(written) && Number(written) > 0)
}

const yieldSchema = z.object({
  quantity: z.string().refine(isYieldQuantity, strings.errors.yieldQuantity),
  // Measured once trimmed, in UTF-16 units, as the back end does.
  label: z
    .string()
    .refine((typed) => typed.trim().length <= LIMITS.yieldLabel, strings.errors.yieldLabelTooLong),
})

/** Everything that makes a recipe acceptable, with what to say when it is not. */
export const editorSchema = z.object({
  title: z.string().superRefine((typed, context) => {
    if (typed.length > LIMITS.title) {
      context.addIssue({ code: 'custom', message: strings.errors.titleTooLong })
    } else if (typed.trim() === '') {
      context.addIssue({ code: 'custom', message: strings.errors.titleRequired })
    }
  }),
  introduction: richTextSchema,
  categories: z
    .array(choiceSchema)
    .min(1, strings.errors.categoriesRequired)
    .max(LIMITS.categories, strings.errors.tooManyCategories),
  tags: z.array(choiceSchema).max(LIMITS.tags, strings.errors.tooManyTags),
  photos: z.array(photoSchema).max(LIMITS.photos, strings.errors.tooManyPhotos),
  groups: z
    .array(groupSchema)
    .min(1, strings.errors.groupsRequired)
    .max(LIMITS.groups, strings.errors.tooManyGroups),
  steps: z
    .array(stepSchema)
    .min(1, strings.errors.stepsRequired)
    .max(LIMITS.steps, strings.errors.tooManySteps),
  advice: richTextSchema,
  recipeYield: yieldSchema,
})

/**
 * The same shape without the rules: what a draft may hold. A draft is whatever was typed so far (an
 * ingredient not chosen yet, a quantity half written), so it is read with the shape and never the
 * rules, and anything that does not have the shape is not a draft.
 */
export const draftValuesSchema = z.object({
  title: z.string(),
  introduction: z.string(),
  categories: z.array(choiceSchema),
  tags: z.array(choiceSchema),
  photos: z.array(z.object({ mediaId: z.string(), altText: z.string() })),
  groups: z.array(
    z.object({
      title: z.string(),
      lines: z.array(
        z.object({
          ingredient: choiceSchema.nullable(),
          quantity: z.string(),
          unitId: z.string(),
          note: z.string(),
        }),
      ),
    }),
  ),
  steps: z.array(
    z.object({
      html: z.string(),
      photos: z.array(z.object({ mediaId: z.string(), altText: z.string() })),
    }),
  ),
  advice: z.string(),
  // Absent from the drafts written before a recipe could say what it makes.
  recipeYield: z.object({ quantity: z.string(), label: z.string() }).optional(),
})
