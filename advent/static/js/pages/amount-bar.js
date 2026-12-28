/* Horizontal bar that compares amounts. The figures are always written next to it. */

import { createElement } from '../page.js'

/**
 * Creates a bar.
 * @param {{amount: number, className: string}[]} parts Coloured parts, from left to right.
 * @param {number} total Amount of a full bar.
 * @returns {HTMLElement} Bar, hidden from screen readers since the text says the same.
 */
export function createAmountBar(parts, total) {
  const bar = createElement('div', { className: 'amount-bar', ariaHidden: 'true' })
  let freeShare = 100
  for (const { amount, className } of parts) {
    const share = total > 0 ? Math.min(freeShare, (amount / total) * 100) : 0
    freeShare -= share
    const part = createElement('span', { className })
    part.style.width = `${share}%`
    bar.append(part)
  }
  return bar
}

/**
 * Creates the bar of a budget: money spent, then ideas.
 * @param {{spent: number, planned: number, budget: number | null}} figures Amounts of a person or of the year.
 * @returns {HTMLElement} Bar.
 */
export function createBudgetBar({ spent, planned, budget }) {
  const isOverrun = budget !== null && spent > budget
  const parts = [
    { amount: spent, className: isOverrun ? 'overrun' : 'spent' },
    { amount: planned, className: 'planned' },
  ]
  return createAmountBar(parts, budget ?? spent + planned)
}
