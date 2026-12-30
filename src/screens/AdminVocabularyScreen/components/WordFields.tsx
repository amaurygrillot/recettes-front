import { ErrorBanner } from '../../../components/ErrorBanner/ErrorBanner'
import { SelectField } from '../../../components/SelectField/SelectField'
import { TextField } from '../../../components/TextField/TextField'
import { strings } from '../strings'
import type { WordForm } from '../useWordForm'

/** The limits of the contract. */
const MAX_NAME = 100
const MAX_ABBREVIATION = 20

/** What a word has: a name; for a category, where it is filed; for a unit, how it is shortened. */
export function WordFields({ form, nameLabel }: { form: WordForm; nameLabel: string }) {
  return (
    <>
      {form.failure !== undefined && (
        <ErrorBanner message={`${strings.notSaved} ${form.failure}`} />
      )}
      <TextField
        label={nameLabel}
        value={form.name}
        error={form.nameError}
        maxLength={MAX_NAME}
        readOnly={form.pending}
        autoComplete="off"
        // eslint-disable-next-line jsx-a11y/no-autofocus -- it appears because its button was pressed
        autoFocus
        onChange={(event) => {
          form.changeName(event.target.value)
        }}
      />
      {form.kind === 'units' && (
        <TextField
          label={strings.abbreviation}
          note={strings.optional}
          value={form.abbreviation}
          maxLength={MAX_ABBREVIATION}
          readOnly={form.pending}
          autoComplete="off"
          autoCapitalize="none"
          onChange={(event) => {
            form.setAbbreviation(event.target.value)
          }}
        />
      )}
      {form.kind === 'categories' && (
        <SelectField
          label={strings.parent}
          emptyLabel={strings.noParent}
          value={form.parentId}
          disabled={form.pending}
          options={form.parents.map(({ id, name, ancestors }) => ({
            value: id,
            label: [...ancestors.map((above) => above.name), name].join(' › '),
          }))}
          onChange={(event) => {
            form.setParentId(event.target.value)
          }}
        />
      )}
    </>
  )
}
