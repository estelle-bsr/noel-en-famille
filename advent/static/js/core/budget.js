/* Christmas budget: spending by person, averages of the past years, and comparison with the gifts received. */

import { IDEA, OFFERED, RECEIVED, groupByPerson, isSamePerson } from './gifts.js'

/** Person used for the budget of the whole year. */
export const EVERYONE = ''

/** How far the gift of a person is. */
export const READY = 'ready'
export const IDEA_ONLY = 'idea'
export const NOTHING_YET = 'missing'

const PRICE_FORMAT = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  trailingZeroDisplay: 'stripIfInteger',
})

/**
 * Writes an amount in euros.
 * @param {number} amount Amount.
 * @returns {string} Text such as "35 €".
 */
export function formatPrice(amount) {
  return PRICE_FORMAT.format(amount)
}

/**
 * Adds up amounts without the rounding errors of decimal numbers.
 * @param {(number | null)[]} amounts Amounts, null when unknown.
 * @returns {number} Sum, to the cent.
 */
function sumAmounts(amounts) {
  return Math.round(amounts.reduce((sum, amount) => sum + (amount ?? 0), 0) * 100) / 100
}

/**
 * Adds up the prices of the gifts of a year.
 * @param {object[]} gifts Recorded gifts.
 * @param {string} status Offered, received or idea.
 * @param {number} year Year.
 * @returns {number} Sum of the known prices.
 */
function sumPrices(gifts, status, year) {
  return sumAmounts(gifts.filter((gift) => gift.status === status && gift.year === year).map(({ price }) => price))
}

/**
 * Counts the gifts of a year without a price.
 * @param {object[]} gifts Recorded gifts.
 * @param {string} status Offered, received or idea.
 * @param {number} year Year.
 * @returns {number} Number of gifts.
 */
function countUnpriced(gifts, status, year) {
  return gifts.filter((gift) => gift.status === status && gift.year === year && gift.price === null).length
}

/**
 * Writes the sum of several gifts, and says when it is incomplete.
 * @param {number} amount Sum of the known prices.
 * @param {number} unpricedCount Number of gifts without a price.
 * @returns {string} Text such as "35 € + 1 sans prix".
 */
export function describeSum(amount, unpricedCount) {
  if (!unpricedCount) return formatPrice(amount)
  return amount ? `${formatPrice(amount)} + ${unpricedCount} sans prix` : `${unpricedCount} sans prix`
}

/**
 * Computes the average spent in a year, from the earlier years with at least one known price.
 * @param {object[]} gifts Gifts of one person.
 * @param {string} status Offered or received.
 * @param {number} year Year being prepared, not counted.
 * @returns {number | null} Average, or null without any earlier price.
 */
export function getYearlyAverage(gifts, status, year) {
  const pricedGifts = gifts.filter((gift) => gift.status === status && gift.price !== null && gift.year < year)
  if (!pricedGifts.length) return null
  const yearCount = new Set(pricedGifts.map((gift) => gift.year)).size
  return sumAmounts([sumAmounts(pricedGifts.map(({ price }) => price)) / yearCount])
}

/**
 * Tells whether a budget concerns a person, or the whole year.
 * @param {{person: string}} budget Recorded budget.
 * @param {string} person Name, or EVERYONE.
 * @returns {boolean} True when it does.
 */
function isBudgetOf(budget, person) {
  return person === EVERYONE ? budget.person === EVERYONE : isSamePerson(budget.person, person)
}

/**
 * Finds a budget.
 * @param {{person: string, year: number, amount: number}[]} budgets Recorded budgets.
 * @param {string} person Name, or EVERYONE.
 * @param {number} year Year.
 * @returns {number | null} Amount, or null when none was chosen.
 */
export function getBudget(budgets, person, year) {
  return budgets.find((budget) => budget.year === year && isBudgetOf(budget, person))?.amount ?? null
}

/**
 * Replaces or removes a budget.
 * @param {{person: string, year: number, amount: number}[]} budgets Recorded budgets.
 * @param {{person: string, year: number, amount: number | null}} newBudget Budget, with a null amount to remove it.
 * @returns {object[]} New list.
 */
export function setBudget(budgets, newBudget) {
  const others = budgets.filter((budget) => budget.year !== newBudget.year || !isBudgetOf(budget, newBudget.person))
  return newBudget.amount === null ? others : [...others, newBudget]
}

/**
 * Lists what remains to buy: the ideas of a year, by person.
 * @param {object[]} gifts Recorded gifts.
 * @param {number} year Year.
 * @returns {{groups: {person: string, gifts: object[]}[], total: number, unpricedCount: number}} Shopping list.
 */
export function buildShoppingList(gifts, year) {
  const ideas = gifts.filter((gift) => gift.status === IDEA && gift.year === year)
  return {
    groups: groupByPerson(ideas),
    total: sumPrices(ideas, IDEA, year),
    unpricedCount: countUnpriced(ideas, IDEA, year),
  }
}

/**
 * Renames a person in the gifts and the budgets. With the name of someone already known, both are merged:
 * the budget already chosen for that name is kept.
 * @param {{gifts: object[], budgets: object[]}} state Data of the family.
 * @param {string} oldName Current name.
 * @param {string} newName New name.
 * @returns {{gifts: object[], budgets: object[]}} New lists.
 */
export function renamePerson({ gifts, budgets }, oldName, newName) {
  const isRenamed = ({ person }) => person === oldName || isSamePerson(person, oldName)
  const rename = (entry) => (isSamePerson(entry.person, newName) ? { ...entry, person: newName } : entry)
  const keptBudgets = budgets.filter((budget) => !isRenamed(budget)).map(rename)
  const movedBudgets = budgets
    .filter((budget) => isRenamed(budget) && getBudget(keptBudgets, newName, budget.year) === null)
    .map((budget) => ({ ...budget, person: newName }))
  return {
    gifts: gifts.map((gift) => (isRenamed(gift) ? { ...gift, person: newName } : rename(gift))),
    budgets: [...keptBudgets, ...movedBudgets],
  }
}

/**
 * Sums up a year for each person already known.
 * @param {{gifts: object[], budgets: object[]}} state Data of the family.
 * @param {number} year Year.
 * @returns {object[]} One row by person, in alphabetical order.
 */
export function buildPersonRows({ gifts, budgets }, year) {
  const budgetOnly = budgets.filter(({ person }) => person !== EVERYONE)
  return groupByPerson([...gifts, ...budgetOnly]).map(({ person, gifts: entries }) => {
    const budget = getBudget(budgets, person, year)
    const spent = sumPrices(entries, OFFERED, year)
    return {
      person,
      gifts: entries.filter(({ status }) => status),
      budget,
      spent,
      remaining: budget === null ? null : sumAmounts([budget, -spent]),
      planned: sumPrices(entries, IDEA, year),
      received: sumPrices(entries, RECEIVED, year),
      unpricedCount: countUnpriced(entries, OFFERED, year),
      averageOffered: getYearlyAverage(entries, OFFERED, year),
      averageReceived: getYearlyAverage(entries, RECEIVED, year),
    }
  })
}

/**
 * Tells how far the gift of a person is.
 * @param {{gifts: object[]}} row Row of the person.
 * @param {number} year Year.
 * @returns {string} READY, IDEA_ONLY or NOTHING_YET.
 */
export function getStage({ gifts }, year) {
  const statuses = gifts.filter((gift) => gift.year === year).map(({ status }) => status)
  if (statuses.includes(OFFERED)) return READY
  return statuses.includes(IDEA) ? IDEA_ONLY : NOTHING_YET
}

/**
 * Writes what is left of a budget. An overrun is told in words, not only in colour.
 * @param {number | null} remaining Amount left, or null without a budget.
 * @returns {string} Text, possibly empty.
 */
export function describeRemaining(remaining) {
  if (remaining === null) return ''
  return remaining < 0 ? `Dépassé de ${formatPrice(-remaining)}` : `Reste ${formatPrice(remaining)}`
}

/**
 * Sums up a year for the whole family.
 * @param {{gifts: object[], budgets: object[]}} state Data of the family.
 * @param {number} year Year.
 * @returns {object} Totals. The budget is the sum of the budgets by person when no total was chosen.
 */
export function buildYearTotals(state, year) {
  const rows = buildPersonRows(state, year)
  const hasShares = rows.some(({ budget }) => budget !== null)
  const shared = sumAmounts(rows.map(({ budget }) => budget))
  const budget = getBudget(state.budgets, EVERYONE, year) ?? (hasShares ? shared : null)
  const spent = sumPrices(state.gifts, OFFERED, year)
  const spendingCount = rows.filter((row) => row.spent > 0).length
  return {
    year,
    budget,
    spent,
    remaining: budget === null ? null : sumAmounts([budget, -spent]),
    planned: sumPrices(state.gifts, IDEA, year),
    received: sumPrices(state.gifts, RECEIVED, year),
    unpricedOffered: countUnpriced(state.gifts, OFFERED, year),
    unpricedReceived: countUnpriced(state.gifts, RECEIVED, year),
    averageByPerson: spendingCount ? sumAmounts([spent / spendingCount]) : null,
    personCount: rows.length,
    readyCount: rows.filter((row) => getStage(row, year) === READY).length,
  }
}

/**
 * Lists the years to display.
 * @param {{gifts: object[], budgets: object[]}} state Data of the family.
 * @param {number} currentYear Current year, always present.
 * @returns {number[]} Years, the most recent first.
 */
export function listYears({ gifts, budgets }, currentYear) {
  const years = [...gifts, ...budgets].map(({ year }) => year)
  return [...new Set([currentYear, ...years])].toSorted((first, second) => second - first)
}

/**
 * Warns when a gift would exceed the budget of the person, or of the year.
 * @param {{id?: string, person: string, year: number, status: string, price: number | null}} candidate Gift being typed.
 * @param {{gifts: object[], budgets: object[]}} state Data of the family.
 * @returns {string[]} Sentences for the user, possibly none.
 */
export function describeOverruns(candidate, { gifts, budgets }) {
  const { person, year, price } = candidate
  if (candidate.status === RECEIVED || !price) return []
  const otherGifts = gifts.filter((gift) => gift.id !== candidate.id)
  const personGifts = otherGifts.filter((gift) => isSamePerson(gift.person, person))
  const checks = [
    { budget: getBudget(budgets, person, year), concernedGifts: personGifts, name: `pour ${person}` },
    { budget: getBudget(budgets, EVERYONE, year), concernedGifts: otherGifts, name: `total de ${year}` },
  ]
  return checks
    .map(({ budget, concernedGifts, name }) => {
      const excess = budget === null ? 0 : sumAmounts([sumPrices(concernedGifts, OFFERED, year), price, -budget])
      return excess > 0 ? `Avec ce cadeau, vous dépassez de ${formatPrice(excess)} votre budget ${name}.` : ''
    })
    .filter(Boolean)
}
