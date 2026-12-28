/* Shopping list: ideas of the year by person, to read in a shop or to print. */

import { buildShoppingList, describeSum, formatPrice } from '../core/budget.js'
import { createElement, getElement } from '../page.js'

/**
 * Creates the line of an idea, with a box to tick on paper.
 * @param {{label: string, price: number | null}} idea Idea.
 * @returns {HTMLElement} List item.
 */
function createIdeaLine({ label, price }) {
  return createElement(
    'li',
    {},
    createElement('span', { className: 'box', ariaHidden: 'true' }),
    createElement('span', { className: 'gift-name' }, label),
    createElement('span', { className: 'gift-details' }, price === null ? 'sans prix' : formatPrice(price)),
  )
}

/**
 * Opens the shopping list.
 * @param {object[]} gifts Recorded gifts.
 * @param {number} year Year.
 */
export function openShoppingList(gifts, year) {
  const { groups, total, unpricedCount } = buildShoppingList(gifts, year)
  getElement('shopping-title').textContent = `Liste de courses · Noël ${year}`
  const blocks = groups.map(({ person, gifts: ideas }) =>
    createElement(
      'section',
      {},
      createElement('h3', {}, person),
      createElement('ul', {}, ...ideas.map(createIdeaLine)),
    ),
  )
  getElement('shopping-list').replaceChildren(...blocks)
  getElement('shopping-total').textContent = `Total : ${describeSum(total, unpricedCount)}`
  getElement('shopping-dialog').showModal()
}

/** Prepares the buttons of the window. */
export function prepareShoppingDialog() {
  getElement('shopping-close').addEventListener('click', () => getElement('shopping-dialog').close())
  getElement('shopping-print').addEventListener('click', () => window.print())
}
