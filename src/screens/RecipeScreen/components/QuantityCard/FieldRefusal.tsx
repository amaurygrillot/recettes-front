import { FieldMessage } from '../../../../components/TextField/fieldParts'
import { strings as fieldStrings } from '../../../../components/TextField/strings'

export interface FieldRefusalProps {
  /** The id the field is described by. */
  id: string
  /** Why what is typed is not taken, or nothing while it is. */
  message: string | undefined
}

/**
 * The line under a field of the setting card. Its region is always there, so that a refusal that
 * appears while the number is typed is announced.
 */
export function FieldRefusal({ id, message }: FieldRefusalProps) {
  return (
    <div role="status" className="wrap-anywhere not-empty:pt-1.5">
      <FieldMessage
        id={id}
        status="error"
        message={message}
        counter={undefined}
        counterLabel={fieldStrings.counter}
      />
    </div>
  )
}
