import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  AT_EASE,
  PROGRESSING,
  TOO_EARLY,
  TO_ENCOURAGE,
  assess,
  listPlayedSeasons,
  sumBySubject,
} from '../../advent/static/js/core/report.js'

const createDoor = (score, finished = true) => ({ questionIds: ['a', 'b', 'c'], score, finished })

test('finished doors are added up by subject', () => {
  const results = sumBySubject({ 1: createDoor(3), 6: createDoor(1), 2: createDoor(2), 11: createDoor(0, false) })
  assert.deepEqual(results[0], { subject: 'maths', doorCount: 2, score: 4, total: 6 })
  assert.deepEqual(results[1], { subject: 'french', doorCount: 1, score: 2, total: 3 })
  assert.deepEqual(results[4], { subject: 'world', doorCount: 0, score: 0, total: 0 })
})

test('the assessment waits for enough questions', () => {
  assert.equal(assess({ score: 0, total: 2 }), TOO_EARLY)
  assert.equal(assess({ score: 13, total: 15 }), AT_EASE)
  assert.equal(assess({ score: 2, total: 3 }), PROGRESSING)
  assert.equal(assess({ score: 1, total: 3 }), TO_ENCOURAGE)
})

test('only the seasons really played are listed', () => {
  const seasons = { 2024: { 1: createDoor(3) }, 2025: { 1: createDoor(0, false) }, 2026: { 1: createDoor(2) } }
  assert.deepEqual(listPlayedSeasons(seasons), [2026, 2024])
  assert.deepEqual(listPlayedSeasons({}), [])
})
