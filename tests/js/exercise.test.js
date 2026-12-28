import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  adaptLevel,
  findQuestion,
  getSubject,
  isRightAnswer,
  personalise,
  pickQuestions,
} from '../../advent/static/js/core/exercise.js'

const finished = (score) => ({ finished: true, score, questionIds: ['a', 'b', 'c'] })

test('subjects follow one another', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(getSubject), ['maths', 'french', 'logic', 'english', 'world', 'maths'])
})

test('the level follows the results, by one class at most', () => {
  assert.equal(adaptLevel(3, 'maths', {}), 3)
  assert.equal(adaptLevel(3, 'maths', { 1: finished(3), 6: finished(3), 11: finished(3) }), 4)
  assert.equal(adaptLevel(3, 'maths', { 1: finished(1) }), 2)
  assert.equal(adaptLevel(3, 'maths', { 1: finished(3), 6: finished(0) }), 3)
  assert.equal(adaptLevel(3, 'maths', { 2: finished(3) }), 3)
  assert.equal(adaptLevel(5, 'maths', { 1: finished(3) }), 5)
  assert.equal(adaptLevel(1, 'maths', { 1: finished(0) }), 1)
})

test('a calm exercise of one question also changes the level', () => {
  const calm = (score) => ({ finished: true, score, questionIds: ['a'] })
  assert.equal(adaptLevel(3, 'maths', { 1: calm(1) }), 4)
  assert.equal(adaptLevel(3, 'maths', { 1: calm(0) }), 2)
})

test('questions already seen come last', () => {
  const questions = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }))
  assert.deepEqual(pickQuestions(questions, new Set(['a', 'b']), () => 0.5, 3).toSorted(), ['c', 'd', 'e'])
  assert.equal(pickQuestions(questions, new Set(['a', 'b', 'c', 'd']), () => 0.5, 3)[0], 'e')
})

test('a question is found from its identifier', () => {
  const catalog = { questions: { maths: { 2: ['first', 'second'] } } }
  assert.equal(findQuestion(catalog, 'maths-2-1'), 'second')
  assert.equal(findQuestion(catalog, 'other-9-1'), undefined)
})

test('texts receive the name and tastes of the child, as typed', () => {
  assert.equal(personalise('{name} a 3 {items}.', { name: '$& Léo', interest: 'space' }), '$& Léo a 3 fusées.')
})

test('capitals and spaces do not matter, accents do', () => {
  assert.equal(isRightAnswer({ answer: 'traîneau' }, '  Traîneau '), true)
  assert.equal(isRightAnswer({ answer: 'traîneau' }, 'traineau'), false)
  assert.equal(isRightAnswer({ answer: '12' }, '21'), false)
})
