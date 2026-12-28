/* Example family, displayed with ?demo. Every person is fictitious. */

import { EVERYONE } from './budget.js'
import { FREE_PACE, getSeason } from './calendar.js'
import { cleanComfort } from './comfort.js'
import { SUBJECT_ORDER, getSubject } from './exercise.js'
import { IDEA, OFFERED, RECEIVED } from './gifts.js'
import { STATE_VERSION } from './state.js'
import { DEFAULT_THEME, SANTA_MESSAGE } from './themes.js'

const DEMO_SCORES = [3, 2, 3, 3, 2, 3, 1, 3, 3, 2, 3, 3, 2, 3, 3, 3, 2, 3, 3, 2, 3, 3, 3]

/**
 * Creates the finished doors of the example child.
 * @returns {object} Doors by day.
 */
function createDemoDoors() {
  const doors = {}
  DEMO_SCORES.forEach((score, index) => {
    const day = index + 1
    const firstRank = Math.floor(index / 5) * 3
    const questionIds = [0, 1, 2].map((offset) => `${getSubject(day)}-3-${firstRank + offset}`)
    doors[day] = { questionIds, finished: true, score }
  })
  return doors
}

/**
 * Creates the gifts of the example family.
 * @param {number} season Current season.
 * @returns {object[]} Gifts.
 */
function createDemoGifts(season) {
  return [
    ['Mamie', 'Une écharpe en laine', 2024, OFFERED, 32],
    ['Papi', 'Un livre de recettes', 2024, OFFERED, 25],
    ['Mamie', 'Une boîte de thés', 2025, OFFERED, 40],
    ['Oncle Sacha', 'Un jeu de société', 2025, OFFERED, 30],
    ['Mamie', 'Un plaid', 2025, RECEIVED, 35],
    ['Oncle Sacha', 'Une lampe', 2025, RECEIVED, null],
    ['Mamie', 'Un carnet d’aquarelle', season, OFFERED, 28],
    ['Papi', 'Des gants de jardinage', season, IDEA, 18],
  ].map(([person, label, year, status, price], index) => ({
    id: `demo-${index + 1}`,
    person,
    label,
    year,
    status,
    price,
  }))
}

/**
 * Creates the data of the example family.
 * @param {Date} today Current date.
 * @returns {object} State to display.
 */
export function createDemoState(today) {
  const season = getSeason(today)
  const child = {
    id: 'demo-child',
    name: 'Camille',
    level: 3,
    interest: 'space',
    color: 'sky',
    theme: DEFAULT_THEME,
    favorite: '',
    finalMessage: SANTA_MESSAGE,
    achievement: 'tu as appris à nager cet été',
    message: 'Nous avons hâte de voir les étoiles avec toi',
    signature: 'Mamie et Papi',
    subjectLevels: Object.fromEntries(SUBJECT_ORDER.map((subject) => [subject, 0])),
    comfort: cleanComfort(),
    seasons: { [season]: createDemoDoors() },
  }
  return {
    version: STATE_VERSION,
    settings: { pace: FREE_PACE, parentCode: '', recoveryCode: '', nextReminder: 0 },
    activeChildId: child.id,
    children: [child],
    gifts: createDemoGifts(season),
    budgets: [
      { person: EVERYONE, year: season, amount: 150 },
      { person: 'Mamie', year: season, amount: 40 },
      { person: 'Papi', year: season, amount: 35 },
    ],
  }
}
