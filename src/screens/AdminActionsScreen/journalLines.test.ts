import { describe, expect, it } from 'vitest'
import { adminAction } from '../../test/fakeAdmin'
import { byDay, toJournalLine } from './journalLines'

const NOW = new Date(2026, 11, 30, 18)
const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 5).toISOString()

describe('a line of the journal', () => {
  it.each([
    [adminAction(), 'Recette «\u00a0Soupe de panais\u00a0» masquée'],
    [adminAction({ targetLabel: null }), 'Recette masquée'],
    [
      adminAction({ type: 'REGISTRATION_REJECTED', targetLabel: 'toto75' }),
      'Compte de toto75 refusé',
    ],
    [adminAction({ type: 'MEMBER_DELETED', targetLabel: 'odile74' }), 'Compte d’odile74 supprimé'],
    [adminAction({ type: 'MEMBER_DELETED', targetLabel: null }), 'Un compte supprimé'],
    [adminAction({ type: 'ADMIN_NAMED', targetLabel: 'papi.lu' }), 'papi.lu nommé admin'],
    [adminAction({ type: 'ADMIN_NAMED', targetLabel: null }), 'Un compte nommé admin'],
    [
      adminAction({ type: 'MEMBER_TWO_FACTOR_RESET', targetLabel: 'camille' }),
      'Double authentification de camille remise à zéro',
    ],
    [adminAction({ type: 'LOGIN_CODE_REFUSED', targetLabel: null }), 'Code refusé à la connexion'],
  ])('is a sentence', (action, sentence) => {
    expect(toJournalLine(action, undefined, NOW).sentence).toBe(sentence)
  })

  it.each([
    ['admin-1', 'papi.lu', 'toi'],
    ['admin-2', 'odile74', 'odile74'],
    ['admin-3', null, 'un compte supprimé'],
  ])('names who did it', (actorId, actorUsername, shown) => {
    const action = adminAction({ actorId, actorUsername })
    expect(toJournalLine(action, 'admin-1', NOW).actor).toBe(shown)
  })

  it('comes under its day, in the order of the journal', () => {
    const lines = [at(30, 11), at(30, 9), at(29, 8), at(12, 8)].map((occurredAt, index) =>
      toJournalLine(adminAction({ id: String(index), occurredAt }), undefined, NOW),
    )
    const days = byDay(lines)
    expect(days.map(({ day }) => day)).toEqual(['Aujourd’hui', 'Hier', '12 déc. 2026'])
    expect(days[0]?.lines.map(({ time }) => time)).toEqual(['11:05', '09:05'])
  })
})
