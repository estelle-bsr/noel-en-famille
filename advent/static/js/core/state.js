/* Shape of the saved data, and cleaning of any document that comes from outside. */

import { DAYS_AFTER_BACKUP, planReminder } from './backup.js'
import { DATED_PACE, DOOR_COUNT, FREE_PACE, suggestPace } from './calendar.js'
import { cleanComfort } from './comfort.js'
import { INTERESTS, QUESTIONS_PER_DOOR, SUBJECT_ORDER } from './exercise.js'
import { IDEA, OFFERED, RECEIVED } from './gifts.js'
import { RECOVERY_CODE_PATTERN } from './parent-code.js'
import { DEFAULT_THEME, FAMILY_MESSAGE, SANTA_MESSAGE, THEMES } from './themes.js'

export const STATE_VERSION = 1
export const COLORS = {
  raspberry: { label: 'Framboise', value: '#d1345b' },
  forest: { label: 'Sapin', value: '#2f8f5b' },
  sky: { label: 'Ciel', value: '#3b7dd8' },
  violet: { label: 'Violet', value: '#8b5cf6' },
  orange: { label: 'Orange', value: '#e07a2f' },
}

const LONGEST_NAME = 40
const LONGEST_TEXT = 300
const LONGEST_LIST = 5000
const HIGHEST_PRICE = 100000
const FIRST_YEAR = 1950
const LAST_YEAR = 2100
const LATEST_TIME = 8.64e15

/**
 * Creates the data of a new family.
 * @param {Date} today Current date.
 * @returns {object} Empty state.
 */
export function createState(today) {
  return {
    version: STATE_VERSION,
    settings: {
      pace: suggestPace(today),
      parentCode: '',
      recoveryCode: '',
      nextReminder: planReminder(today, DAYS_AFTER_BACKUP),
    },
    activeChildId: '',
    children: [],
    gifts: [],
    budgets: [],
  }
}

/**
 * Creates an identifier for a child or a gift.
 * @returns {string} Unique identifier.
 */
export function createId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Keeps a text only if it is one, without extra spaces and up to a length.
 * @param {unknown} value Value to clean.
 * @param {number} longest Largest number of characters.
 * @returns {string} Clean text, possibly empty.
 */
function cleanText(value, longest) {
  return typeof value === 'string' ? value.trim().slice(0, longest) : ''
}

/**
 * Keeps a whole number between two bounds.
 * @param {unknown} value Value to clean.
 * @param {number} smallest Lower bound.
 * @param {number} largest Upper bound.
 * @param {number} fallback Value used when the given one is not acceptable.
 * @returns {number} Acceptable number.
 */
function cleanNumber(value, smallest, largest, fallback) {
  return Number.isInteger(value) && value >= smallest && value <= largest ? value : fallback
}

/**
 * Keeps an amount in euros, to the cent.
 * @param {unknown} value Value to clean.
 * @returns {number | null} Amount, or null when it is unknown.
 */
function cleanPrice(value) {
  return Number.isFinite(value) && value >= 0 && value <= HIGHEST_PRICE ? Math.round(value * 100) / 100 : null
}

/**
 * Keeps a list only if it is one, up to a reasonable size.
 * @param {unknown} value Value to clean.
 * @returns {object[]} List of objects.
 */
function cleanList(value) {
  if (!Array.isArray(value)) return []
  return value.filter((entry) => entry && typeof entry === 'object').slice(0, LONGEST_LIST)
}

/**
 * Cleans the opened doors of every season of a child.
 * @param {unknown} seasons Seasons by year, each holding doors by day.
 * @returns {object} Clean seasons.
 */
function cleanSeasons(seasons) {
  const result = {}
  for (const [year, doors] of Object.entries(seasons ?? {})) {
    if (!/^\d{4}$/.test(year)) continue
    result[year] = {}
    for (const [day, door] of Object.entries(doors ?? {})) {
      const isDay = /^\d{1,2}$/.test(day) && Number(day) >= 1 && Number(day) <= DOOR_COUNT
      if (!isDay || !Array.isArray(door?.questionIds)) continue
      const questionIds = door.questionIds.filter((id) => /^[a-z]+-\d-\d+$/.test(id)).slice(0, QUESTIONS_PER_DOOR)
      if (!questionIds.length) continue
      const score = cleanNumber(door.score, 0, questionIds.length, 0)
      result[year][Number(day)] = { questionIds, finished: door.finished === true, score }
    }
  }
  return result
}

/**
 * Cleans the levels chosen by subject.
 * @param {object | undefined} levels Levels by subject.
 * @returns {Record<string, number>} Level of every subject, 0 meaning the child's class.
 */
function cleanSubjectLevels(levels) {
  return Object.fromEntries(SUBJECT_ORDER.map((subject) => [subject, cleanNumber(levels?.[subject], 0, 5, 0)]))
}

/**
 * Cleans a child profile.
 * @param {object} child Profile to clean.
 * @returns {object} Clean profile.
 */
export function cleanChild(child) {
  return {
    id: cleanText(child.id, LONGEST_NAME) || createId(),
    name: cleanText(child.name, LONGEST_NAME),
    level: cleanNumber(child.level, 1, 5, 1),
    interest: Object.hasOwn(INTERESTS, child.interest) ? child.interest : 'space',
    color: Object.hasOwn(COLORS, child.color) ? child.color : 'raspberry',
    theme: Object.hasOwn(THEMES, child.theme) ? child.theme : DEFAULT_THEME,
    favorite: cleanText(child.favorite, LONGEST_NAME),
    finalMessage: child.finalMessage === FAMILY_MESSAGE ? FAMILY_MESSAGE : SANTA_MESSAGE,
    achievement: cleanText(child.achievement, LONGEST_TEXT),
    message: cleanText(child.message, LONGEST_TEXT),
    signature: cleanText(child.signature, LONGEST_NAME),
    subjectLevels: cleanSubjectLevels(child.subjectLevels),
    comfort: cleanComfort(child.comfort),
    seasons: cleanSeasons(child.seasons),
  }
}

/**
 * Cleans a gift.
 * @param {object} gift Gift to clean.
 * @returns {object} Clean gift.
 */
export function cleanGift(gift) {
  return {
    id: cleanText(gift.id, LONGEST_NAME) || createId(),
    person: cleanText(gift.person, LONGEST_NAME),
    label: cleanText(gift.label, LONGEST_TEXT),
    year: cleanNumber(gift.year, FIRST_YEAR, LAST_YEAR, new Date().getFullYear()),
    status: [IDEA, RECEIVED].includes(gift.status) ? gift.status : OFFERED,
    price: cleanPrice(gift.price),
  }
}

/**
 * Cleans a budget.
 * @param {object} budget Budget to clean. An empty person means the whole year.
 * @returns {{person: string, year: number, amount: number | null}} Clean budget.
 */
export function cleanBudget(budget) {
  return {
    person: cleanText(budget.person, LONGEST_NAME),
    year: cleanNumber(budget.year, FIRST_YEAR, LAST_YEAR, new Date().getFullYear()),
    amount: cleanPrice(budget.amount),
  }
}

/**
 * Cleans a whole document: a backup may have been modified by hand.
 * @param {unknown} document Document read from the storage or from a backup.
 * @param {Date} today Current date.
 * @returns {object | null} Clean state, or null when it is not a backup of this application.
 */
export function cleanState(document, today) {
  if (document?.version !== STATE_VERSION) return null
  const children = cleanList(document.children)
    .map(cleanChild)
    .filter((child) => child.name)
  const activeChild = children.find((child) => child.id === document.activeChildId) ?? children[0]
  const pace = document.settings?.pace
  return {
    version: STATE_VERSION,
    settings: {
      pace: pace === DATED_PACE || pace === FREE_PACE ? pace : suggestPace(today),
      parentCode: /^\d{4}$/.test(document.settings?.parentCode) ? document.settings.parentCode : '',
      recoveryCode: RECOVERY_CODE_PATTERN.test(document.settings?.recoveryCode) ? document.settings.recoveryCode : '',
      nextReminder: cleanNumber(document.settings?.nextReminder, 0, LATEST_TIME, 0),
    },
    activeChildId: activeChild?.id ?? '',
    children,
    gifts: cleanList(document.gifts)
      .map(cleanGift)
      .filter((gift) => gift.person && gift.label),
    budgets: cleanList(document.budgets)
      .map(cleanBudget)
      .filter(({ amount }) => amount !== null),
  }
}
