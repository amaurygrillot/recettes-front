import { StatusPill } from '../../components/StatusPill/StatusPill'
import { strings } from './strings'
import { useCodeMandatory } from './memberFacts'

/** Whether an administrator has their second factor: « Code en place », « Code à mettre en place ». */
export function AdminCodePill({ active }: { active: boolean }) {
  const mandatory = useCodeMandatory()
  if (active) return <StatusPill tone="on">{strings.code.active}</StatusPill>
  if (mandatory) return <StatusPill tone="todo">{strings.code.todo}</StatusPill>
  return <StatusPill tone="off">{strings.code.none}</StatusPill>
}
