import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createDemoState } from '../../advent/static/js/core/demo.js'
import { buildNativityFinale, buildSantaFilm, findBestSubject } from '../../advent/static/js/core/story.js'
import { BACKDROPS } from '../../advent/static/js/film/backdrops.js'
import { MELODIES, getFrequency, scheduleMelody } from '../../advent/static/js/film/music.js'
import { ACTORS, MOTIONS, buildTimeline, wrapCaption } from '../../advent/static/js/film/scene.js'

const readFilms = (name) =>
  Object.values(JSON.parse(readFileSync(new URL(`../../advent/static/data/${name}`, import.meta.url), 'utf8')))
const films = [...readFilms('films.json'), ...readFilms('nativity.json')]
const [demoChild] = createDemoState(new Date(2026, 11, 5)).children
const doors = demoChild.seasons[2026]
const subjects = { maths: 'Mathématiques', french: 'Français', logic: 'Logique', english: 'Anglais', world: 'Monde' }
const santaFilm = buildSantaFilm(demoChild, doors, subjects)
const getTexts = (film) => film.shots.flatMap((shot) => shot.captions)

test('films only use existing drawings, movements and tunes', () => {
  for (const film of [...films, santaFilm]) {
    assert.ok(MELODIES[film.melody], film.title)
    for (const shot of film.shots) {
      assert.ok(BACKDROPS[shot.backdrop], film.title)
      for (const actor of shot.actors) assert.ok(ACTORS[actor.name] && MOTIONS[actor.motion], film.title)
    }
  }
})

test('the message of Father Christmas uses everything the parent wrote', () => {
  const text = getTexts(santaFilm).join(' ')
  for (const expected of [
    'Camille',
    'nager',
    'étoiles avec toi.',
    'Mamie et Papi',
    'Exercices terminés : 23',
    'l’espace',
  ]) {
    assert.ok(text.includes(expected), expected)
  }
})

test('the child is never addressed formally', () => {
  const text = [...films, santaFilm].flatMap((film) => [film.title, ...getTexts(film)]).join(' ')
  assert.doesNotMatch(text, /\b(vous|votre|vos)\b/i)
})

test('the parent chooses who speaks at the end of the Nativity', () => {
  const child = { ...demoChild, theme: 'nativity', finalMessage: 'santa' }
  const birthFilm = films.at(-1)
  const santaText = getTexts(buildNativityFinale(birthFilm, child, doors, subjects)).join(' ')
  assert.match(santaText, /Jésus est né.*Ho ho ho.*la crèche est complète/)
  const familyChild = { ...child, finalMessage: 'family' }
  const familyText = getTexts(buildNativityFinale(birthFilm, familyChild, doors, subjects)).join(' ')
  assert.match(familyText, /Jésus est né.*ta famille a un message.*Mamie et Papi/)
  assert.doesNotMatch(familyText, /Ho ho ho|père Noël/)
})

test('the free text of the parent is quoted as typed', () => {
  const text = getTexts(buildSantaFilm({ ...demoChild, favorite: 'les robots' }, doors, subjects)).join(' ')
  assert.match(text, /ce que tu aimes : les robots et l’espace !/)
})

test('the optional parts disappear when they are empty', () => {
  const child = { ...demoChild, achievement: '', message: '', signature: '' }
  const text = getTexts(buildSantaFilm(child, {}, subjects)).join(' ')
  assert.doesNotMatch(text, /undefined|tendresse|fierté|matière/)
})

test('the best subject is the one with the best results', () => {
  assert.equal(findBestSubject({}), '')
  const questionIds = ['a', 'b', 'c']
  const results = { 1: { finished: true, score: 1, questionIds }, 2: { finished: true, score: 3, questionIds } }
  assert.equal(findBestSubject(results), 'french')
})

test('subtitles follow one another without a gap', () => {
  const timeline = buildTimeline(santaFilm)
  assert.equal(timeline[0].start, 0)
  timeline.slice(1).forEach((step, index) => assert.equal(step.start, timeline[index].end))
})

test('the calm mode leaves more time to read', () => {
  assert.ok(buildTimeline(santaFilm, true).at(-1).end > buildTimeline(santaFilm).at(-1).end)
})

test('long subtitles are cut into lines without losing a word', () => {
  const caption = 'mot '.repeat(60).trim()
  const lines = wrapCaption(caption)
  assert.ok(lines.length > 1 && lines.every((line) => line.length <= 58))
  assert.equal(lines.join(' '), caption)
})

test('the tune covers the film and the A is at 440 Hz', () => {
  assert.equal(getFrequency(69), 440)
  const schedule = scheduleMelody('jingle', 30)
  assert.ok(schedule.at(-1).start < 30 && schedule.at(-1).start > 25)
})
