/* Gift memory: recognises a gift already offered to the same person, even worded differently. */

export const OFFERED = 'offered'
export const RECEIVED = 'received'
export const IDEA = 'idea'
export const SAME = 'same'
export const SIMILAR = 'similar'

const SIMILARITY_THRESHOLD = 0.6
const SHORTEST_FUZZY_WORD = 5
const LINK_WORDS = new Set(
  'a au aux avec ce cette d de des du en et l la le les ma mes mon nouveau nouvelle par petit petite pour sa ses son sur un une'.split(
    ' ',
  ),
)

/**
 * Reduces a word to a common form: no plural mark.
 * @param {string} word Word in lower case, without accents.
 * @returns {string} Singular-like form.
 */
function removePlural(word) {
  return word.length > 3 ? word.replace(/[sx]$/, '') : word
}

/**
 * Splits a text into meaningful words, without accents, capitals, plurals or link words.
 * @param {string} text Name of a gift or of a person.
 * @returns {string[]} Sorted words, each one once.
 */
export function extractWords(text) {
  const plainText = text
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
  const words = plainText.split(/[^\p{Letter}\p{Number}]+/u).filter((word) => word && !LINK_WORDS.has(word))
  return [...new Set(words.map(removePlural))].toSorted()
}

/**
 * Tells whether two words differ by at most one typing mistake.
 * @param {string} first First word.
 * @param {string} second Second word.
 * @returns {boolean} True when the words are the same or nearly.
 */
export function areCloseWords(first, second) {
  if (first === second) return true
  const [short, long] = first.length <= second.length ? [first, second] : [second, first]
  if (short.length < SHORTEST_FUZZY_WORD || long.length - short.length > 1) return false
  let start = 0
  while (start < short.length && short[start] === long[start]) start += 1
  const shortRest = short.slice(short.length === long.length ? start + 1 : start)
  return shortRest === long.slice(start + 1)
}

/**
 * Measures how much two gifts look alike.
 * @param {string} firstLabel Name of the first gift.
 * @param {string} secondLabel Name of the second gift.
 * @returns {number} From 0 (nothing in common) to 1 (same gift).
 */
export function compareGifts(firstLabel, secondLabel) {
  const firstWords = extractWords(firstLabel)
  const secondWords = extractWords(secondLabel)
  if (!firstWords.length || !secondWords.length) return 0
  const shared = firstWords.filter((word) => secondWords.some((other) => areCloseWords(word, other))).length
  return Math.min(1, (2 * shared) / (firstWords.length + secondWords.length))
}

/**
 * Tells whether two names designate the same person, whatever the capitals and accents.
 * @param {string} first First name.
 * @param {string} second Second name.
 * @returns {boolean} True for the same person.
 */
export function isSamePerson(first, second) {
  const firstWords = extractWords(first)
  return firstWords.length > 0 && firstWords.join(' ') === extractWords(second).join(' ')
}

/**
 * Groups gifts by person, whatever the way the name was typed.
 * @param {object[]} gifts Gifts to group.
 * @returns {{person: string, gifts: object[]}[]} Groups in alphabetical order.
 */
export function groupByPerson(gifts) {
  const groups = []
  for (const gift of gifts) {
    const group = groups.find(({ person }) => isSamePerson(person, gift.person))
    if (group) group.gifts.push(gift)
    else groups.push({ person: gift.person, gifts: [gift] })
  }
  return groups.toSorted((first, second) => first.person.localeCompare(second.person, 'fr'))
}

/**
 * Looks for gifts already recorded for the same person that look like a new one. A received gift is not checked:
 * nobody can avoid receiving the same thing twice.
 * @param {{id?: string, person: string, label: string, status?: string}} candidate Gift being typed or checked.
 * @param {{id: string, person: string, label: string, year: number, status: string}[]} gifts Recorded gifts.
 * @returns {{gift: object, level: string}[]} Matches: same gifts first, then the most recent.
 */
export function findRepeatedGifts(candidate, gifts) {
  if (candidate.status === RECEIVED) return []
  return gifts
    .filter((gift) => gift.id !== candidate.id && isSamePerson(gift.person, candidate.person))
    .map((gift) => ({ gift, similarity: compareGifts(gift.label, candidate.label) }))
    .filter(({ similarity }) => similarity >= SIMILARITY_THRESHOLD)
    .toSorted((first, second) => second.similarity - first.similarity || second.gift.year - first.gift.year)
    .map(({ gift, similarity }) => ({ gift, level: similarity === 1 ? SAME : SIMILAR }))
}

/**
 * Writes the alert displayed for a match.
 * @param {{gift: {person: string, label: string, year: number, status: string}, level: string}} match Match found.
 * @returns {string} Sentence for the user.
 */
export function describeMatch({ gift, level }) {
  const { person, label, year, status } = gift
  if (status === IDEA) return `Cette idée ressemble à « ${label} », déjà notée pour ${person} en ${year}.`
  if (status === RECEIVED) {
    return level === SAME
      ? `Attention, c’est ${person} qui vous a offert « ${label} » en ${year}.`
      : `Cela ressemble à « ${label} », que ${person} vous a offert en ${year}.`
  }
  if (level === SAME) return `Vous avez déjà offert « ${label} » à ${person} en ${year}.`
  return `Cela ressemble à « ${label} », déjà offert à ${person} en ${year}.`
}
