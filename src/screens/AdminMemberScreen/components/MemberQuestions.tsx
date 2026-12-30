import type { Member } from '../../../api/members'
import { DangerSheet } from '../../../app/admin/DangerSheet'
import { CodeSheet } from '../../../app/codeEntry/CodeSheet'
import { QuestionSheet } from '../../../components/QuestionSheet/QuestionSheet'
import { formatShortDate } from '../../../lib/formatShortDate'
import { actions, dangers, questions, strings } from '../strings'
import type { MemberActionsState } from '../useMemberActions'

/** The sheets behind the buttons: a yes for what can be undone, a name and a code for the rest. */
export function MemberQuestions({ member, page }: { member: Member; page: MemberActionsState }) {
  const { username, recipeCount, listCount, approvedAt } = member
  const { asked, pending, run, close } = page
  const shared = { pending: pending !== undefined, onClose: close }

  return (
    <>
      {(['suspend', 'reset-code'] as const).map((action) => {
        const words = questions[action]
        const question = { title: words.title(username), text: words.text, confirm: words.confirm }
        return (
          <div key={action}>
            <QuestionSheet
              {...shared}
              {...question}
              open={asked === action && !page.codeWanted}
              pendingLabel={strings.pending}
              error={page.error}
              onConfirm={() => {
                run(action)
              }}
            />
            <CodeSheet
              {...shared}
              {...question}
              open={asked === action && page.codeWanted}
              onSubmit={(code, refuse) => {
                run(action, code, refuse)
              }}
            />
          </div>
        )
      })}
      {(['name', 'remove-rights', 'delete'] as const).map((action) => {
        const { title, facts, warning } = dangers[action]
        return (
          <DangerSheet
            key={action}
            {...shared}
            open={asked === action}
            title={title(username)}
            facts={
              typeof facts === 'function'
                ? facts(recipeCount, listCount, formatShortDate(approvedAt) ?? '')
                : facts
            }
            warning={warning}
            word={username}
            confirm={actions[action].button}
            onSubmit={(code, refuse) => {
              run(action, code, refuse)
            }}
          />
        )
      })}
    </>
  )
}
