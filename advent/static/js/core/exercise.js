/* Choice, personalisation and correction of the exercises. */

export const QUESTIONS_PER_DOOR = 3
export const QUESTIONS_IN_CALM_MODE = 1
export const SUBJECT_ORDER = ['maths', 'french', 'logic', 'english', 'world']

const LOWEST_LEVEL = 1
const HIGHEST_LEVEL = 5
const LARGEST_SHIFT = 1
const STRUGGLING_SHARE = 1 / 3

/** Favourite things of the child: `items` completes the problems and the films. */
export const INTERESTS = {
  space: { label: 'L’espace', items: 'fusées' },
  dinosaurs: { label: 'Les dinosaures', items: 'dinosaures' },
  animals: { label: 'Les animaux', items: 'peluches' },
  football: { label: 'Le ballon', items: 'ballons' },
  music: { label: 'La musique', items: 'tambours' },
  reading: { label: 'La lecture', items: 'livres' },
  cooking: { label: 'La cuisine', items: 'biscuits' },
  drawing: { label: 'Le dessin', items: 'crayons' },
}

/**
 * Gives the subject of a door.
 * @param {number} day Door number.
 * @returns {string} Subject key.
 */
export function getSubject(day) {
  return SUBJECT_ORDER[(day - 1) % SUBJECT_ORDER.length]
}

/**
 * Computes the level to offer in a subject, from the results already obtained in it.
 * A perfect exercise raises the level, a difficult one lowers it, by one class at most.
 * @param {number} baseLevel Level of the child's class.
 * @param {string} subject Subject key.
 * @param {Record<string, {finished: boolean, score: number, questionIds: string[]}>} doors Doors already opened, by day.
 * @returns {number} Level from 1 to 5.
 */
export function adaptLevel(baseLevel, subject, doors) {
  let shift = 0
  for (const day of Object.keys(doors).map(Number)) {
    const door = doors[day]
    if (getSubject(day) !== subject || !door.finished) continue
    if (door.score === door.questionIds.length) shift += 1
    else if (door.score / door.questionIds.length <= STRUGGLING_SHARE) shift -= 1
    shift = Math.max(-LARGEST_SHIFT, Math.min(LARGEST_SHIFT, shift))
  }
  return Math.max(LOWEST_LEVEL, Math.min(HIGHEST_LEVEL, baseLevel + shift))
}

/**
 * Picks the questions of a door, avoiding those the child has already seen.
 * @param {object[]} questions Questions of the right subject and level.
 * @param {Set<string>} seenIds Identifiers of the questions already asked.
 * @param {() => number} random Source of randomness, from 0 to 1.
 * @param {number} count Number of questions to pick.
 * @returns {string[]} Identifiers of the chosen questions.
 */
export function pickQuestions(questions, seenIds, random, count) {
  const ranked = questions.map((question) => ({
    id: question.id,
    rank: (seenIds.has(question.id) ? 1 : 0) + random(),
  }))
  ranked.sort((first, second) => first.rank - second.rank)
  return ranked.slice(0, count).map((question) => question.id)
}

/**
 * Finds a question from its identifier, written "subject-level-rank".
 * @param {object} catalog Catalog sent by Django.
 * @param {string} id Identifier of the question.
 * @returns {object | undefined} The question, if it still exists.
 */
export function findQuestion(catalog, id) {
  const [subject, level, rank] = id.split('-')
  return catalog.questions[subject]?.[level]?.[rank]
}

/**
 * Completes a text with the child's first name and favourite things.
 * @param {string} text Text with {name} and {items} markers.
 * @param {{name: string, interest: string}} child The child.
 * @returns {string} Personalised text.
 */
export function personalise(text, child) {
  return text.replaceAll('{name}', () => child.name).replaceAll('{items}', INTERESTS[child.interest].items)
}

/**
 * Compares an answer with the expected one, ignoring capitals and extra spaces.
 * @param {{answer: string}} question The question.
 * @param {string} answer What the child answered.
 * @returns {boolean} True when the answer is right.
 */
export function isRightAnswer(question, answer) {
  const simplify = (text) => text.normalize('NFC').trim().replaceAll(/\s+/g, ' ').toLocaleLowerCase('fr')
  return simplify(question.answer) === simplify(answer)
}
