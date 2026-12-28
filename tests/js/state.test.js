import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDemoState } from '../../advent/static/js/core/demo.js'
import { cleanState, createId, createState } from '../../advent/static/js/core/state.js'

const today = new Date(2026, 11, 5)

test('a new state and the demonstration are already clean', () => {
  for (const state of [createState(today), createDemoState(today)]) assert.deepEqual(cleanState(state, today), state)
})

test('anything that is not a backup is refused', () => {
  for (const document of [null, undefined, 3, 'text', [], {}, { version: 99 }]) {
    assert.equal(cleanState(document, today), null)
  }
})

test('damaged values are replaced and unusable entries removed', () => {
  const state = cleanState(
    {
      version: 1,
      settings: { pace: 'other', parentCode: '12' },
      activeChildId: 'missing',
      children: [
        { name: ' Zoé ', level: 42, interest: 'constructor', color: '__proto__', seasons: { 2026: { 99: {}, 1: 5 } } },
        { name: '' },
        null,
      ],
      gifts: [{ person: 'Papi' }, { person: 'Papi', label: 'Livre', year: '2024', status: 'x', price: -3 }],
      budgets: [
        { year: 2026, amount: 12.349 },
        { person: 'Papi', year: 2026, amount: '40' },
      ],
    },
    today,
  )
  assert.deepEqual(state.settings, { pace: 'dated', parentCode: '', recoveryCode: '', nextReminder: 0 })
  assert.equal(state.children.length, 1)
  const [child] = state.children
  assert.deepEqual([child.name, child.level, child.interest, child.color], ['Zoé', 1, 'space', 'raspberry'])
  assert.deepEqual(child.seasons, { 2026: {} })
  assert.deepEqual(child.comfort, { readAloud: false, largeText: false, calm: false, colorBlind: false })
  assert.equal(child.subjectLevels.maths, 0)
  assert.equal(state.activeChildId, child.id)
  assert.equal(state.gifts.length, 1)
  assert.equal(state.gifts[0].status, 'offered')
  assert.equal(state.gifts[0].price, null)
  assert.deepEqual(state.budgets, [{ person: '', year: 2026, amount: 12.35 }])
})

test('identifiers are different', () => {
  assert.notEqual(createId(), createId())
})
