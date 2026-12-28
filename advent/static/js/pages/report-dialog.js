/* Report of a child by subject, for the parents. */

import { getSeason } from '../core/calendar.js'
import { adaptLevel } from '../core/exercise.js'
import {
  AT_EASE,
  PROGRESSING,
  TOO_EARLY,
  TO_ENCOURAGE,
  assess,
  listPlayedSeasons,
  sumBySubject,
} from '../core/report.js'
import { createElement, getElement } from '../page.js'
import { createAmountBar } from './amount-bar.js'

const ASSESSMENTS = {
  [AT_EASE]: 'À l’aise',
  [PROGRESSING]: 'Avance bien',
  [TO_ENCOURAGE]: 'À encourager',
  [TOO_EARLY]: 'Trop tôt pour le dire',
}

let child
let levelNames

/**
 * Describes the results in a subject. The level is only known for the current season.
 * @param {{subject: string, score: number, total: number}} result Result in the subject.
 * @param {number} year Season displayed.
 * @returns {string} Text such as "13 sur 15 · prochain exercice : CM1".
 */
function describeResult({ subject, score, total }, year) {
  const result = total ? `${score} sur ${total}` : 'Aucun exercice terminé'
  if (year !== getSeason(new Date())) return result
  const level = adaptLevel(child.subjectLevels[subject] || child.level, subject, child.seasons[year])
  return `${result} · prochain exercice : ${levelNames[level]}`
}

/** Displays the results of the chosen season. */
function displaySeason() {
  const year = Number(getElement('report-season').value)
  const results = sumBySubject(child.seasons[year])
  const doorCount = results.reduce((sum, result) => sum + result.doorCount, 0)
  getElement('report-title').textContent = `Bilan de ${child.name} · ${year}`
  getElement('report-summary').textContent =
    `${doorCount} ${doorCount > 1 ? 'cases terminées' : 'case terminée'} sur 24`
  const lines = results.map((result) => {
    const assessment = assess(result)
    return createElement(
      'li',
      {},
      createElement(
        'div',
        { className: 'report-line' },
        createElement('strong', {}, getElement(`level-${result.subject}`).labels[0].textContent),
        createElement('span', { className: `badge ${assessment}` }, ASSESSMENTS[assessment]),
      ),
      createAmountBar([{ amount: result.score, className: 'spent' }], result.total),
      createElement('p', { className: 'muted' }, describeResult(result, year)),
    )
  })
  getElement('report-subjects').replaceChildren(...lines)
}

/**
 * Opens the report of a child who has finished at least one door.
 * @param {object} chosenChild Profile of the child.
 */
export function openReport(chosenChild) {
  child = chosenChild
  const years = listPlayedSeasons(child.seasons)
  const options = years.map((year) => createElement('option', { value: year }, `Noël ${year}`))
  getElement('report-season').replaceChildren(...options)
  getElement('report-season').hidden = years.length < 2
  displaySeason()
  getElement('report-dialog').showModal()
}

/**
 * Prepares the window.
 * @param {string[]} names Names of the classes, by level.
 */
export function prepareReport(names) {
  levelNames = names
  getElement('report-season').addEventListener('change', displaySeason)
  getElement('report-close').addEventListener('click', () => getElement('report-dialog').close())
  getElement('report-print').addEventListener('click', () => window.print())
}
