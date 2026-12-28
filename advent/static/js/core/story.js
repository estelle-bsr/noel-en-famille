/* Texts of the personalised film that ends the calendar. */

import { INTERESTS } from './exercise.js'
import { sumBySubject } from './report.js'
import { FAMILY_MESSAGE, NATIVITY } from './themes.js'

/**
 * Finds the subject in which the child did best.
 * @param {Record<string, {finished: boolean, score: number, questionIds: string[]}>} doors Doors of the season, by day.
 * @returns {string} Subject key, or an empty text when nothing is finished.
 */
export function findBestSubject(doors) {
  const ranked = sumBySubject(doors)
    .filter(({ total }) => total > 0)
    .toSorted((first, second) => second.score / second.total - first.score / first.total)
  return ranked[0]?.subject ?? ''
}

/**
 * Adds a full stop to a sentence written by a parent, unless it already ends with a punctuation mark.
 * @param {string} text Sentence.
 * @returns {string} Punctuated sentence.
 */
function punctuate(text) {
  return /[.!?…]$/.test(text) ? text : `${text}.`
}

/**
 * Names what the child likes: the free text of the parent first, then the interest of the list.
 * @param {{favorite: string, interest: string}} child Profile of the child.
 * @returns {string} Text such as "les robots et l’espace".
 */
function describeTastes(child) {
  const interest = INTERESTS[child.interest].label.toLocaleLowerCase('fr')
  return child.favorite ? `${child.favorite} et ${interest}` : interest
}

/**
 * Lists the words of the family, without the parts left empty.
 * @param {{message: string, signature: string}} child Profile of the child.
 * @returns {string[]} Subtitles.
 */
function listFamilyWords(child) {
  const words = []
  if (child.message) words.push(punctuate(child.message))
  if (child.signature) words.push(`Avec toute la tendresse de ${child.signature}.`)
  return words
}

/**
 * Builds the film of Father Christmas for a child.
 * @param {object} child Profile of the child.
 * @param {Record<string, object>} doors Doors of the season, by day.
 * @param {Record<string, string>} subjects Subject names by key.
 * @returns {object} Film, in the same format as films.json.
 */
export function buildSantaFilm(child, doors, subjects) {
  const finishedDoors = Object.values(doors).filter((door) => door.finished)
  const successes = finishedDoors.reduce((total, door) => total + door.score, 0)
  const bestSubject = findBestSubject(doors)
  const speech = [
    `Ho ho ho ! Bonsoir ${child.name} !`,
    `Mes lutins m’ont tout raconté. Exercices terminés : ${finishedDoors.length} ! Réponses justes du premier coup : ${successes} !`,
  ]
  if (bestSubject)
    speech.push(`Ta matière la plus brillante : ${subjects[bestSubject].toLocaleLowerCase('fr')}. Bravo !`)
  if (child.achievement) speech.push(`Je sais aussi ceci : ${punctuate(child.achievement)} Quelle fierté !`)
  speech.push(`Et je n’ai pas oublié ce que tu aimes : ${describeTastes(child)} !`)
  const conclusion =
    child.theme === NATIVITY
      ? 'Grâce à tes efforts, la crèche est complète.'
      : 'Grâce à tes étincelles de savoir, l’étoile brille de nouveau.'
  const farewell = [conclusion, ...listFamilyWords(child), `Joyeux Noël, ${child.name} !`]
  return {
    title: 'Le message du père Noël',
    melody: 'wish',
    shots: [
      { ...SHOTS.sky, captions: [`Cette nuit, quelqu’un cherche la maison de ${child.name}…`] },
      { ...SHOTS.portrait, captions: speech },
      { ...SHOTS.farewell, captions: farewell },
    ],
  }
}

/**
 * Builds the end of the Nativity: the birth, then the message chosen by the parent.
 * @param {object} birthFilm Last film of nativity.json.
 * @param {object} child Profile of the child.
 * @param {Record<string, object>} doors Doors of the season, by day.
 * @param {Record<string, string>} subjects Subject names by key.
 * @returns {object} Film, in the same format as films.json.
 */
export function buildNativityFinale(birthFilm, child, doors, subjects) {
  if (child.finalMessage !== FAMILY_MESSAGE) {
    return { ...birthFilm, shots: [...birthFilm.shots, ...buildSantaFilm(child, doors, subjects).shots] }
  }
  const captions = [`${child.name}, ta famille a un message pour toi.`]
  if (child.achievement) captions.push(`Cette année, ${punctuate(child.achievement)} Quelle fierté !`)
  captions.push(...listFamilyWords(child), `Joyeux Noël, ${child.name} !`)
  return { ...birthFilm, shots: [...birthFilm.shots, { ...birthFilm.shots[0], captions }] }
}

const SHOTS = {
  sky: {
    backdrop: 'village',
    actors: [{ name: 'sleigh', x: 640, y: 230, scale: 1.1, motion: 'cross' }],
  },
  portrait: {
    backdrop: 'livingRoom',
    actors: [
      { name: 'tree', x: 1090, y: 560, scale: 1.1, motion: 'still' },
      { name: 'santa', x: 560, y: 560, scale: 1.25, motion: 'still' },
      { name: 'gift', x: 900, y: 560, scale: 1.1, motion: 'bob' },
    ],
  },
  farewell: {
    backdrop: 'village',
    actors: [
      { name: 'star', x: 960, y: 170, scale: 1.4, motion: 'sway' },
      { name: 'tree', x: 960, y: 580, scale: 1.5, motion: 'still' },
      { name: 'santa', x: 420, y: 590, scale: 0.95, motion: 'bob' },
      { name: 'elf', x: 690, y: 590, scale: 0.9, motion: 'hop' },
    ],
  },
}
