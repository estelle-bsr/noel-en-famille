import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  RECOVERY_CODE_PATTERN,
  changeParentCode,
  createRecoveryCode,
  formatRecoveryCode,
  isRecoveryCode,
} from '../../advent/static/js/core/parent-code.js'

const noCode = { pace: 'free', parentCode: '', recoveryCode: '' }

test('recovery codes have the expected form', () => {
  for (let draw = 0; draw < 200; draw++) assert.match(createRecoveryCode(), RECOVERY_CODE_PATTERN)
})

test('a recovery code is accepted as copied from paper', () => {
  assert.equal(formatRecoveryCode('ABCDEF23'), 'ABCD-EF23')
  assert.equal(isRecoveryCode(' abcd-ef23 ', 'ABCDEF23'), true)
  assert.equal(isRecoveryCode('ABCDEF24', 'ABCDEF23'), false)
  assert.equal(isRecoveryCode('', ''), false)
})

test('a new code brings a new recovery code, the same code keeps it', () => {
  const settings = changeParentCode(noCode, '4821')
  assert.match(settings.recoveryCode, RECOVERY_CODE_PATTERN)
  assert.equal(changeParentCode(settings, '4821').recoveryCode, settings.recoveryCode)
  assert.notEqual(changeParentCode(settings, '1234').recoveryCode, settings.recoveryCode)
  assert.deepEqual(changeParentCode(settings, ''), noCode)
})
