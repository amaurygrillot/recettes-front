import { useId } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { FilterChip } from '../../../../components/FilterChip/FilterChip'
import { FieldMessage } from '../../../../components/TextField/fieldParts'
import { describeField, FIELD_BORDERS } from '../../../../components/TextField/fieldStatus'
import { classNames } from '../../../../lib/classNames'
import type { EditorValues } from '../../editorModel'
import { messageOf } from '../../fieldError'
import { strings } from '../../strings'

const { recipeYield: text } = strings

const INPUT = 'h-14 rounded-m px-3.5 text-label text-ink-900 placeholder:text-ink-700 disabled-look'

/**
 * « La recette donne combien ? », at the head of the ingredients, whose quantities are for that
 * number: a number and a word (« personnes », « parts » or the author's own), both optional.
 */
export function YieldField() {
  const { register, setValue, control, formState } = useFormContext<EditorValues>()
  const word = useWatch({ control, name: 'recipeYield.label' })
  const messageId = useId()
  const numberError = messageOf(formState.errors.recipeYield?.quantity)
  const wordError = messageOf(formState.errors.recipeYield?.label)
  const refusals = [numberError, wordError].filter((error) => error !== undefined)
  const helping = refusals.length === 0
  const { status, message } = describeField({
    error: helping ? undefined : refusals.join(' '),
    hint: text.hint,
  })
  // The one line under the two fields describes each field it is about, and both when it is help.
  const numberDescribed = helping || numberError !== undefined
  const wordDescribed = helping || wordError !== undefined

  return (
    // `data-optional`: a link to what is missing in the section does not stop here.
    <fieldset id="recipe-yield" data-optional className="min-w-0">
      <legend className="pb-2 text-body font-bold">
        {text.legend}{' '}
        <span className="ml-1 text-detail font-normal text-ink-700">{strings.optional}</span>
      </legend>
      <div className="flex flex-col gap-2">
        <div className="flex gap-2.5">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={text.number}
            aria-invalid={numberError === undefined ? undefined : true}
            aria-describedby={numberDescribed ? messageId : undefined}
            placeholder={text.numberExample}
            className={classNames(
              INPUT,
              'w-24 shrink-0',
              FIELD_BORDERS[numberError === undefined ? 'idle' : 'error'],
            )}
            {...register('recipeYield.quantity')}
          />
          <input
            type="text"
            aria-label={text.word}
            aria-invalid={wordError === undefined ? undefined : true}
            aria-describedby={wordDescribed ? messageId : undefined}
            placeholder={text.wordExample}
            // `w-0`: a field's own default width would make a narrow screen's page wider than it.
            className={classNames(
              INPUT,
              'w-0 flex-1',
              FIELD_BORDERS[wordError === undefined ? 'idle' : 'error'],
            )}
            {...register('recipeYield.label')}
          />
        </div>
        <div role="group" aria-label={text.choices} className="grid grid-cols-2 gap-2">
          {text.words.map((choice) => (
            <FilterChip
              key={choice}
              selected={word.trim().toLowerCase() === choice}
              onClick={() => {
                setValue('recipeYield.label', choice, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }}
            >
              {choice}
            </FilterChip>
          ))}
        </div>
        <FieldMessage
          id={messageId}
          status={status}
          message={message}
          counter={undefined}
          counterLabel={strings.counter}
        />
      </div>
    </fieldset>
  )
}
