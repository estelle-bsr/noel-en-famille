/* Gifts dashboard: budget of the year, one card by person, and comparison of the years. */

import {
  EVERYONE,
  buildPersonRows,
  buildShoppingList,
  buildYearTotals,
  describeRemaining,
  describeSum,
  formatPrice,
  getBudget,
  listYears,
  setBudget,
} from '../core/budget.js'
import { getNextChristmas, getSeason } from '../core/calendar.js'
import { OFFERED, extractWords } from '../core/gifts.js'
import { cleanBudget } from '../core/state.js'
import { createElement, getElement, showNotice } from '../page.js'
import { startParentPage } from '../parent-gate.js'
import { saveState } from '../storage.js'
import { createAmountBar, createBudgetBar } from './amount-bar.js'
import { openGiftDialog, prepareGiftDialog } from './gift-dialog.js'
import { createPersonCard } from './person-card.js'
import { openPersonDialog, preparePersonDialog } from './person-dialog.js'
import { openShoppingList, prepareShoppingDialog } from './shopping-dialog.js'

/** Data and actions shared with the cards. */
const board = {
  state: null,
  year: getSeason(new Date()),
  nextChristmas: getNextChristmas(new Date()),
  isSearching: false,
  openPeople: new Set(),
  openGift: openGiftDialog,
  addGift: (person) => openGiftDialog({ person, year: board.year }),
  markAsOffered: (gift) => {
    gift.status = OFFERED
    refresh()
  },
  keepIdea: (gift) => {
    gift.year = board.nextChristmas
    refresh()
  },
  renamePerson: openPersonDialog,
  setPersonBudget: (person, amount) => {
    board.state.budgets = setBudget(board.state.budgets, cleanBudget({ person, year: board.year, amount }))
    refresh()
  },
  // The page is updated once the focus has moved to the next field.
  recordBudget: (person, input) =>
    setTimeout(() => board.setPersonBudget(person, input.value === '' ? null : Number(input.value))),
}

/** Saves the gifts, and tells the user if it failed. */
async function save() {
  try {
    await saveState(board.state)
  } catch {
    showNotice('Vos cadeaux n’ont pas pu être enregistrés. Vérifiez que l’application est toujours ouverte.')
  }
}

/** Displays the years to choose from. */
function displaySeasons() {
  const years = listYears(board.state, Math.max(board.year, board.nextChristmas))
  const options = years.map((year) => createElement('option', { value: year }, String(year)))
  getElement('gift-season').replaceChildren(...options)
  getElement('gift-season').value = board.year
}

/** Displays the budget of the year and the key figures. */
function displaySummary() {
  const totals = buildYearTotals(board.state, board.year)
  getElement('summary-spent').textContent = formatPrice(totals.spent)
  getElement('budget-total').value = getBudget(board.state.budgets, EVERYONE, board.year) ?? ''
  getElement('budget-total').placeholder = totals.budget ?? 'budget'
  getElement('summary-bar').replaceChildren(createBudgetBar(totals))
  const notes = []
  if (totals.planned) notes.push(`+ ${formatPrice(totals.planned)} d’idées`)
  if (totals.unpricedOffered) notes.push(`+ ${totals.unpricedOffered} sans prix`)
  getElement('summary-planned').textContent = notes.join(' · ')
  getElement('summary-remaining').textContent = describeRemaining(totals.remaining)
  getElement('summary-remaining').className = totals.remaining < 0 ? 'overrun-text' : ''
  getElement('summary-ready').textContent = `${totals.readyCount} sur ${totals.personCount}`
  getElement('summary-average').textContent =
    totals.averageByPerson === null ? '—' : formatPrice(totals.averageByPerson)
}

/**
 * Displays the cards of the people who match the search.
 * @param {object[]} rows Figures and gifts of each person.
 */
function displayPeople(rows) {
  const searchedWords = extractWords(getElement('gift-search').value)
  board.isSearching = searchedWords.length > 0
  const matches = (text) => {
    const words = extractWords(text)
    return searchedWords.every((searched) => words.some((word) => word.startsWith(searched)))
  }
  const cards = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => matches(row.person) || row.gifts.some(({ label }) => matches(`${row.person} ${label}`)))
    .map(({ row, index }) => createPersonCard(row, index, board))
  const message = createElement('p', { className: 'muted' }, 'Aucune personne et aucun cadeau ne correspondent.')
  getElement('people').replaceChildren(...(cards.length ? cards : [message]))
}

/** Displays the amounts offered and received, year by year. */
function displayHistory() {
  const years = listYears(board.state, board.year)
    .map((year) => buildYearTotals(board.state, year))
    .filter((totals) => totals.spent || totals.received || totals.unpricedOffered || totals.unpricedReceived)
  const highest = Math.max(0, ...years.flatMap(({ spent, received }) => [spent, received]))
  getElement('history').hidden = years.length < 2
  const createLine = (name, amount, unpricedCount, className) =>
    createElement(
      'div',
      { className: 'history-line' },
      createElement('span', { className: 'muted' }, name),
      createAmountBar([{ amount, className }], highest),
      createElement('span', {}, describeSum(amount, unpricedCount)),
    )
  const blocks = years.map(({ year, spent, received, unpricedOffered, unpricedReceived }) =>
    createElement(
      'div',
      {},
      createElement('h3', {}, String(year)),
      createLine('Offert', spent, unpricedOffered, 'spent'),
      createLine('Reçu', received, unpricedReceived, 'received'),
    ),
  )
  getElement('history-years').replaceChildren(...blocks)
}

/** Displays the whole dashboard, and keeps the focus where it was. */
function display() {
  const focusedId = document.activeElement?.id
  const rows = buildPersonRows(board.state, board.year)
  getElement('dashboard').hidden = rows.length === 0
  getElement('dashboard-empty').hidden = rows.length > 0
  getElement('shopping-open').hidden = buildShoppingList(board.state.gifts, board.year).groups.length === 0
  getElement('known-people').replaceChildren(...rows.map(({ person }) => createElement('option', { value: person })))
  displaySeasons()
  displaySummary()
  displayPeople(rows)
  displayHistory()
  if (focusedId) getElement(focusedId)?.focus()
}

/** Saves, then updates everything on the page. */
function refresh() {
  save()
  display()
}

startParentPage((state) => {
  board.state = state
  prepareGiftDialog(state, refresh)
  preparePersonDialog(state, refresh)
  prepareShoppingDialog()
  display()
  getElement('gift-add').addEventListener('click', () => openGiftDialog({ year: board.year }))
  getElement('shopping-open').addEventListener('click', () => openShoppingList(state.gifts, board.year))
  getElement('gift-search').addEventListener('input', display)
  getElement('budget-total').addEventListener('change', ({ target }) => board.recordBudget(EVERYONE, target))
  getElement('gift-season').addEventListener('change', ({ target }) => {
    board.year = Number(target.value)
    display()
  })
})
