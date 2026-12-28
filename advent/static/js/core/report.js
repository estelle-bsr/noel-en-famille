/* Results of a child by subject, for the parents. */

import { SUBJECT_ORDER, getSubject } from './exercise.js'

/** How at ease the child is in a subject. */
export const AT_EASE = 'atEase'
export const PROGRESSING = 'progressing'
export const TO_ENCOURAGE = 'toEncourage'
export const TOO_EARLY = 'tooEarly'

const FEWEST_QUESTIONS = 3
const AT_EASE_SHARE = 0.85
const PROGRESSING_SHARE = 0.6

/**
 * Adds up the finished doors of a season by subject.
 * @param {Record<string, {finished: boolean, score: number, questionIds: string[]}>} doors Doors of the season, by day.
 * @returns {{subject: string, doorCount: number, score: number, total: number}[]} Every subject, in the usual order.
 *   The score counts the right answers given at the first attempt.
 */
export function sumBySubject(doors) {
  const finishedDoors = Object.entries(doors).filter(([, door]) => door.finished)
  return SUBJECT_ORDER.map((subject) => {
    const subjectDoors = finishedDoors.filter(([day]) => getSubject(Number(day)) === subject).map(([, door]) => door)
    return {
      subject,
      doorCount: subjectDoors.length,
      score: subjectDoors.reduce((sum, door) => sum + door.score, 0),
      total: subjectDoors.reduce((sum, door) => sum + door.questionIds.length, 0),
    }
  })
}

/**
 * Tells how at ease the child is, without judging from too few questions.
 * @param {{score: number, total: number}} result Result in a subject.
 * @returns {string} AT_EASE, PROGRESSING, TO_ENCOURAGE or TOO_EARLY.
 */
export function assess({ score, total }) {
  if (total < FEWEST_QUESTIONS) return TOO_EARLY
  const share = score / total
  if (share >= AT_EASE_SHARE) return AT_EASE
  return share >= PROGRESSING_SHARE ? PROGRESSING : TO_ENCOURAGE
}

/**
 * Lists the seasons with at least one finished door.
 * @param {Record<string, Record<string, {finished: boolean}>>} seasons Doors by year, then by day.
 * @returns {number[]} Years, the most recent first.
 */
export function listPlayedSeasons(seasons) {
  return Object.keys(seasons)
    .filter((year) => Object.values(seasons[year]).some((door) => door.finished))
    .map(Number)
    .toSorted((first, second) => second - first)
}
