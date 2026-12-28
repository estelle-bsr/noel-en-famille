import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DEFAULT_THEME, NATIVITY, THEMES, describeProgress } from '../../advent/static/js/core/themes.js'
import { COMPANIONS } from '../../advent/static/js/film/companions.js'
import { CRIB_FIGURES } from '../../advent/static/js/film/crib.js'
import { LANDMARKS } from '../../advent/static/js/film/landmarks.js'
import { ACTORS } from '../../advent/static/js/film/scene.js'
import { getScenery } from '../../advent/static/js/film/scenery.js'

const styles = readFileSync(new URL('../../advent/static/css/themes.css', import.meta.url), 'utf8')

test('every theme has its skies and its board', () => {
  for (const theme of Object.keys(THEMES)) {
    assert.ok(getScenery({ theme }), theme)
    if (theme !== DEFAULT_THEME) assert.ok(styles.includes(`[data-theme='${theme}']`), theme)
  }
})

test('every universe has a landmark and a companion', () => {
  const universes = Object.keys(THEMES).filter((theme) => theme !== DEFAULT_THEME && theme !== NATIVITY)
  assert.deepEqual(Object.keys(LANDMARKS), universes)
  assert.deepEqual(Object.keys(COMPANIONS), universes)
})

test('the crib receives one known figure a day, and Jesus last', () => {
  assert.equal(CRIB_FIGURES.length, 24)
  assert.ok(CRIB_FIGURES.every(({ name }) => ACTORS[name]))
  assert.equal(CRIB_FIGURES.at(-1).name, 'jesus')
})

test('the progress follows the story told', () => {
  assert.equal(describeProgress(DEFAULT_THEME, 3, 24), 'Étincelles rendues à l’étoile : 3 sur 24')
  assert.equal(describeProgress(NATIVITY, 3, 24), 'Figures arrivées dans la crèche : 3 sur 24')
})
