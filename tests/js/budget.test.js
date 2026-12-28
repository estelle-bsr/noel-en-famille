import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  EVERYONE,
  IDEA_ONLY,
  NOTHING_YET,
  READY,
  buildPersonRows,
  buildShoppingList,
  buildYearTotals,
  describeOverruns,
  describeRemaining,
  describeSum,
  formatPrice,
  getBudget,
  getStage,
  getYearlyAverage,
  listYears,
  renamePerson,
  setBudget,
} from '../../advent/static/js/core/budget.js'
import { IDEA, OFFERED, RECEIVED } from '../../advent/static/js/core/gifts.js'

const createGift = (person, year, status, price) => ({ id: `${person}-${year}-${status}`, person, year, status, price })
const gifts = [
  createGift('Mamie', 2024, OFFERED, 30),
  createGift('mamie', 2025, OFFERED, 40.5),
  createGift('Mamie', 2025, RECEIVED, 20),
  createGift('Mamie', 2026, OFFERED, 25),
  createGift('Mamie', 2026, IDEA, 10),
  createGift('Papi', 2025, OFFERED, null),
  createGift('Papi', 2026, OFFERED, null),
]
const budgets = [
  { person: EVERYONE, year: 2026, amount: 60 },
  { person: 'Mamie', year: 2026, amount: 35 },
]
const state = { gifts, budgets }

/**
 * Replaces the special spaces of French amounts, invisible in a failed test.
 * @param {string} text Text to simplify.
 * @returns {string} Text with ordinary spaces.
 */
const simplifySpaces = (text) => text.replaceAll(/\s/g, ' ')

test('amounts are written in French, without useless decimals', () => {
  assert.equal(simplifySpaces(formatPrice(1234.5)), '1 234,50 €')
  assert.equal(simplifySpaces(formatPrice(35)), '35 €')
})

test('the average counts earlier years only, and ignores unknown prices', () => {
  const [mamie, papi] = [gifts.slice(0, 5), gifts.slice(5)]
  assert.equal(getYearlyAverage(mamie, OFFERED, 2026), 35.25)
  assert.equal(getYearlyAverage(mamie, RECEIVED, 2026), 20)
  assert.equal(getYearlyAverage(papi, OFFERED, 2026), null)
})

test('two gifts of the same year are one yearly expense', () => {
  const twice = [createGift('Zoé', 2024, OFFERED, 10), createGift('Zoé', 2024, OFFERED, 20)]
  assert.equal(getYearlyAverage(twice, OFFERED, 2025), 30)
})

test('each person has a row, whatever the way the name was typed', () => {
  const [mamie, papi] = buildPersonRows(state, 2026)
  assert.deepEqual(mamie, {
    person: 'Mamie',
    gifts: gifts.slice(0, 5),
    budget: 35,
    spent: 25,
    remaining: 10,
    planned: 10,
    received: 0,
    unpricedCount: 0,
    averageOffered: 35.25,
    averageReceived: 20,
  })
  assert.deepEqual([papi.budget, papi.remaining, papi.unpricedCount], [null, null, 1])
})

test('the year total uses the chosen budget, else the sum of the shares', () => {
  const totals = buildYearTotals(state, 2026)
  assert.deepEqual([totals.budget, totals.spent, totals.remaining], [60, 25, 35])
  assert.equal(totals.averageByPerson, 25)
  assert.equal(buildYearTotals({ gifts, budgets: budgets.slice(1) }, 2026).budget, 35)
  assert.equal(buildYearTotals(state, 2024).budget, null)
})

test('cents are added without rounding errors', () => {
  const cents = [createGift('Zoé', 2026, OFFERED, 0.1), createGift('Zoé', 2026, OFFERED, 0.2)]
  assert.equal(buildYearTotals({ gifts: cents, budgets: [] }, 2026).spent, 0.3)
})

test('a budget is replaced, or removed when it is emptied', () => {
  const changed = setBudget(budgets, { person: 'mamie', year: 2026, amount: 50 })
  assert.equal(changed.length, 2)
  assert.equal(getBudget(changed, 'Mamie', 2026), 50)
  const emptied = setBudget(changed, { person: 'Mamie', year: 2026, amount: null })
  assert.deepEqual(emptied, [budgets[0]])
})

test('the stage of a person follows the gifts of the year', () => {
  const [mamie, papi] = buildPersonRows(state, 2026)
  assert.equal(getStage(mamie, 2026), READY)
  assert.equal(getStage(papi, 2024), NOTHING_YET)
  assert.equal(getStage({ gifts: [gifts[4]] }, 2026), IDEA_ONLY)
  const { readyCount, personCount } = buildYearTotals(state, 2024)
  assert.deepEqual([readyCount, personCount], [1, 2])
})

test('what is left is told in words', () => {
  assert.equal(simplifySpaces(describeRemaining(12)), 'Reste 12 €')
  assert.equal(simplifySpaces(describeRemaining(-3.5)), 'Dépassé de 3,50 €')
  assert.equal(describeRemaining(null), '')
})

test('an overrun is announced for the person and for the year', () => {
  const candidate = { person: 'Mamie', year: 2026, status: IDEA, price: 40 }
  assert.deepEqual(describeOverruns(candidate, state).map(simplifySpaces), [
    'Avec ce cadeau, vous dépassez de 30 € votre budget pour Mamie.',
    'Avec ce cadeau, vous dépassez de 5 € votre budget total de 2026.',
  ])
  assert.deepEqual(describeOverruns({ ...candidate, price: 10 }, state), [])
  assert.deepEqual(describeOverruns({ ...candidate, status: RECEIVED }, state), [])
})

test('a gift being changed is not counted twice', () => {
  assert.deepEqual(describeOverruns({ ...gifts[3], price: 35 }, state), [])
})

test('a sum says when prices are missing', () => {
  assert.equal(simplifySpaces(describeSum(35, 1)), '35 € + 1 sans prix')
  assert.equal(describeSum(0, 2), '2 sans prix')
  assert.equal(simplifySpaces(describeSum(35, 0)), '35 €')
  assert.equal(buildYearTotals(state, 2025).unpricedOffered, 1)
  assert.equal(buildYearTotals(state, 2025).unpricedReceived, 0)
})

test('the shopping list holds the ideas of the year only', () => {
  const ideas = [...gifts, createGift('Papi', 2026, IDEA, null), createGift('Papi', 2027, IDEA, 5)]
  const { groups, total, unpricedCount } = buildShoppingList(ideas, 2026)
  assert.deepEqual(
    groups.map(({ person, gifts: entries }) => [person, entries.length]),
    [
      ['Mamie', 1],
      ['Papi', 1],
    ],
  )
  assert.deepEqual([total, unpricedCount], [10, 1])
})

test('a person is renamed in every gift and budget', () => {
  const renamed = renamePerson(state, 'Mamie', 'Mamie Rose')
  assert.equal(renamed.gifts.filter(({ person }) => person === 'Mamie Rose').length, 5)
  assert.equal(getBudget(renamed.budgets, 'Mamie Rose', 2026), 35)
  assert.equal(getBudget(renamed.budgets, EVERYONE, 2026), 60)
})

test('only the capitals of a name can be changed', () => {
  const renamed = renamePerson(state, 'Mamie', 'MAMIE')
  assert.equal(renamed.gifts.filter(({ person }) => person === 'MAMIE').length, 5)
  assert.equal(renamed.budgets.length, 2)
})

test('two cards are merged, and the budget already chosen is kept', () => {
  const twoBudgets = [...budgets, { person: 'Papi', year: 2026, amount: 50 }]
  const merged = renamePerson({ gifts, budgets: twoBudgets }, 'Mamie', 'papi')
  assert.equal(buildPersonRows(merged, 2026).length, 1)
  assert.equal(getBudget(merged.budgets, 'Papi', 2026), 50)
  assert.equal(merged.budgets.length, 2)
})

test('years go from the most recent to the oldest', () => {
  assert.deepEqual(listYears(state, 2027), [2027, 2026, 2025, 2024])
})
