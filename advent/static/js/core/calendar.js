/* Dates of the calendar: which season is running and which doors may be opened. */

export const DOOR_COUNT = 24
export const DATED_PACE = 'dated'
export const FREE_PACE = 'free'

const JANUARY = 0
const DECEMBER = 11
const DAY_AFTER_CHRISTMAS = 26

/**
 * Finds the year of the calendar in use. January still belongs to the previous Christmas.
 * @param {Date} today Current date.
 * @returns {number} Year of the season.
 */
export function getSeason(today) {
  return today.getMonth() === JANUARY ? today.getFullYear() - 1 : today.getFullYear()
}

/**
 * Finds the year of the next Christmas to prepare.
 * @param {Date} today Current date.
 * @returns {number} Current year, or the next one from 26 December.
 */
export function getNextChristmas(today) {
  const year = today.getFullYear()
  return today >= new Date(year, DECEMBER, DAY_AFTER_CHRISTMAS) ? year + 1 : year
}

/**
 * Suggests a pace: one door a day in December, free the rest of the year.
 * @param {Date} today Current date.
 * @returns {string} DATED_PACE or FREE_PACE.
 */
export function suggestPace(today) {
  return today.getMonth() === DECEMBER ? DATED_PACE : FREE_PACE
}

/**
 * Tells whether a door may be opened.
 * @param {number} day Door number, from 1 to 24.
 * @param {string} pace DATED_PACE (one door a day) or FREE_PACE (one after the other).
 * @param {Set<number>} finishedDays Doors whose exercise is finished.
 * @param {Date} today Current date.
 * @returns {boolean} True when the door may be opened.
 */
export function isDoorAvailable(day, pace, finishedDays, today) {
  if (finishedDays.has(day)) return true
  if (pace === FREE_PACE) return day === 1 || finishedDays.has(day - 1)
  return today >= new Date(getSeason(today), DECEMBER, day)
}

/**
 * Shuffles the doors on the board, always in the same way for one child.
 * @param {string} seedText Text that decides the order.
 * @returns {number[]} The 24 door numbers.
 */
export function shuffleDoors(seedText) {
  const days = Array.from({ length: DOOR_COUNT }, (_, index) => index + 1)
  let seed = [...seedText].reduce((hash, letter) => (hash * 31 + letter.codePointAt(0)) >>> 0, 7)
  for (let last = days.length - 1; last > 0; last--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const chosen = Math.floor((seed / 2 ** 32) * (last + 1))
    ;[days[last], days[chosen]] = [days[chosen], days[last]]
  }
  return days
}
