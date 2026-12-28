import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isBackupDue, planReminder } from '../../advent/static/js/core/backup.js'
import { cleanComfort, toSpeech } from '../../advent/static/js/core/comfort.js'

const today = new Date(2026, 11, 5)

test('signs are replaced with words before reading aloud', () => {
  assert.equal(toSpeech('8 − 2 = ?'), '8 moins 2 égale combien ?')
  assert.equal(toSpeech('3 × 4 = 12'), '3 fois 4 égale 12')
  assert.equal(toSpeech('Complétez : ___ sapin.'), 'Complétez : … mot à trouver … sapin.')
})

test('only true switches a comfort setting on', () => {
  assert.deepEqual(cleanComfort({ calm: true, largeText: 'yes', other: true }), {
    readAloud: false,
    largeText: false,
    calm: true,
    colorBlind: false,
  })
})

test('the backup reminder waits for its date, and for something to save', () => {
  const settings = { nextReminder: planReminder(today, 7) }
  const later = new Date(2026, 11, 12)
  assert.equal(isBackupDue({ children: [{}], gifts: [], settings }, today), false)
  assert.equal(isBackupDue({ children: [{}], gifts: [], settings }, later), true)
  assert.equal(isBackupDue({ children: [], gifts: [], settings }, later), false)
})
