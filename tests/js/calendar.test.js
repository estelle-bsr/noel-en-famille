import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DATED_PACE,
  FREE_PACE,
  getNextChristmas,
  getSeason,
  isDoorAvailable,
  shuffleDoors,
  suggestPace,
} from '../../advent/static/js/core/calendar.js'

const december5 = new Date(2026, 11, 5, 9)

test('January still belongs to the previous Christmas', () => {
  assert.equal(getSeason(new Date(2027, 0, 31)), 2026)
  assert.equal(getSeason(new Date(2027, 1, 1)), 2027)
})

test('the dated pace opens one door a day', () => {
  assert.equal(isDoorAvailable(5, DATED_PACE, new Set(), december5), true)
  assert.equal(isDoorAvailable(6, DATED_PACE, new Set(), december5), false)
  assert.equal(isDoorAvailable(24, DATED_PACE, new Set(), new Date(2027, 0, 3)), true)
  assert.equal(isDoorAvailable(1, DATED_PACE, new Set(), new Date(2027, 5, 1)), false)
})

test('the free pace opens the doors one after the other', () => {
  assert.equal(isDoorAvailable(1, FREE_PACE, new Set(), december5), true)
  assert.equal(isDoorAvailable(2, FREE_PACE, new Set(), december5), false)
  assert.equal(isDoorAvailable(2, FREE_PACE, new Set([1]), december5), true)
})

test('a finished door can always be seen again', () => {
  assert.equal(isDoorAvailable(20, DATED_PACE, new Set([20]), december5), true)
})

test('the suggested pace depends on the month', () => {
  assert.equal(suggestPace(december5), DATED_PACE)
  assert.equal(suggestPace(new Date(2026, 6, 1)), FREE_PACE)
})

test('the board holds each door once, in a stable order', () => {
  const doors = shuffleDoors('child')
  assert.deepEqual(
    doors.toSorted((first, second) => first - second),
    Array.from({ length: 24 }, (_, index) => index + 1),
  )
  assert.deepEqual(shuffleDoors('child'), doors)
  assert.notDeepEqual(shuffleDoors('other child'), doors)
})

test('the next Christmas is prepared from 26 December', () => {
  assert.equal(getNextChristmas(new Date(2026, 11, 25)), 2026)
  assert.equal(getNextChristmas(new Date(2026, 11, 26)), 2027)
  assert.equal(getNextChristmas(new Date(2027, 0, 2)), 2027)
})
