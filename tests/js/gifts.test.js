import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  IDEA,
  OFFERED,
  RECEIVED,
  SAME,
  SIMILAR,
  areCloseWords,
  compareGifts,
  describeMatch,
  extractWords,
  findRepeatedGifts,
  isSamePerson,
} from '../../advent/static/js/core/gifts.js'

const scarf = { id: '1', person: 'Mamie', label: 'Une écharpe en laine', year: 2024, status: OFFERED }
const find = (person, label, gifts = [scarf]) => findRepeatedGifts({ person, label }, gifts)

test('link words, accents, capitals and plurals are ignored', () => {
  assert.deepEqual(extractWords('Des Écharpes en LAINE'), ['echarpe', 'laine'])
  assert.deepEqual(extractWords('un jeu d’échecs'), ['echec', 'jeu'])
})

test('one typing mistake is accepted in long words only', () => {
  assert.equal(areCloseWords('echarpe', 'echarppe'), true)
  assert.equal(areCloseWords('echarpe', 'echarbe'), true)
  assert.equal(areCloseWords('echarpe', 'echelle'), false)
  assert.equal(areCloseWords('gant', 'gans'), false)
})

test('the same gift for the same person raises the main alert', () => {
  const [match] = find('mamie', 'écharpes de laine')
  assert.equal(match.level, SAME)
  assert.equal(describeMatch(match), 'Vous avez déjà offert « Une écharpe en laine » à Mamie en 2024.')
})

test('a gift worded differently raises a softer alert', () => {
  const [match] = find('Mamie', 'écharpe rouge en laine')
  assert.equal(match.level, SIMILAR)
  assert.match(describeMatch(match), /^Cela ressemble à/)
})

test('another person or another gift raises nothing', () => {
  assert.deepEqual(find('Papi', 'écharpe en laine'), [])
  assert.deepEqual(find('Mamie', 'un livre'), [])
  assert.deepEqual(find('', 'écharpe en laine'), [])
  assert.deepEqual(find('Mamie', 'une'), [])
})

test('a gift is not compared with itself', () => {
  assert.deepEqual(findRepeatedGifts(scarf, [scarf]), [])
})

test('exact matches come first, then the most recent ones', () => {
  const older = { ...scarf, id: '2', year: 2020 }
  const similar = { ...scarf, id: '3', label: 'écharpe bleue en laine', year: 2025 }
  assert.deepEqual(
    find('Mamie', 'écharpe laine', [similar, older, scarf]).map(({ gift }) => gift.id),
    ['1', '2', '3'],
  )
})

test('an idea already noted is announced as an idea', () => {
  const [match] = find('Mamie', 'écharpe laine', [{ ...scarf, status: IDEA }])
  assert.match(describeMatch(match), /déjà notée pour Mamie en 2024/)
})

test('a gift is not given back to the person who offered it', () => {
  const received = [{ ...scarf, status: RECEIVED }]
  assert.equal(
    describeMatch(find('Mamie', 'écharpe laine', received)[0]),
    'Attention, c’est Mamie qui vous a offert « Une écharpe en laine » en 2024.',
  )
  assert.match(describeMatch(find('Mamie', 'écharpe rouge laine', received)[0]), /que Mamie vous a offert en 2024/)
  assert.deepEqual(findRepeatedGifts({ ...scarf, id: '9', status: RECEIVED }, [scarf]), [])
})

test('people are recognised whatever the capitals and accents', () => {
  assert.equal(isSamePerson('Zoé', 'zoe '), true)
  assert.equal(isSamePerson('Zoé', 'Léo'), false)
})

test('similarity stays between 0 and 1', () => {
  assert.equal(compareGifts('livre', 'livre'), 1)
  assert.equal(compareGifts('livre', 'vélo'), 0)
})
