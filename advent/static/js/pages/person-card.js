/* Card of a person on the gifts page: state, budget and gifts. */

import { IDEA_ONLY, NOTHING_YET, READY, describeRemaining, formatPrice, getStage } from '../core/budget.js'
import { IDEA, OFFERED, RECEIVED, describeMatch, findRepeatedGifts } from '../core/gifts.js'
import { createButton, createElement } from '../page.js'
import { createBudgetBar } from './amount-bar.js'

const STATUS_NAMES = { [OFFERED]: 'Offert', [IDEA]: 'Idée', [RECEIVED]: 'Reçu' }
const STATUS_ORDER = Object.keys(STATUS_NAMES)
const STAGE_NAMES = { [READY]: '✓ Prêt', [IDEA_ONLY]: 'Idée', [NOTHING_YET]: 'À trouver' }

/**
 * Creates the line of a gift. A click opens it.
 * @param {object} gift Recorded gift.
 * @param {object} board Data and actions of the page.
 * @param {boolean} hasYear Whether the year is written.
 * @returns {HTMLElement} List item.
 */
function createGiftLine(gift, board, hasYear) {
  const open = createElement(
    'button',
    { type: 'button', className: 'gift-line' },
    createElement('span', { className: `badge ${gift.status}` }, STATUS_NAMES[gift.status]),
    createElement('span', { className: 'gift-name' }, gift.label),
    createElement('span', { className: 'gift-details' }, hasYear ? String(gift.year) : ''),
    createElement('span', { className: 'gift-details' }, gift.price === null ? '' : formatPrice(gift.price)),
  )
  open.addEventListener('click', () => board.openGift(gift))
  const line = createElement('li', {}, open)
  if (gift.status !== IDEA) return line
  const actions = createElement('div', { className: 'actions' })
  if (gift.year === board.year) {
    const [match] = findRepeatedGifts(gift, board.state.gifts)
    if (match) line.append(createElement('p', { className: 'gift-warning' }, `⚠ ${describeMatch(match)}`))
    const button = createButton('C’est offert', 'small', () => board.markAsOffered(gift))
    button.ariaLabel = `C’est offert : ${gift.label}`
    actions.append(button)
  }
  if (gift.year < board.nextChristmas) {
    const button = createButton(`Garder pour ${board.nextChristmas}`, 'small', () => board.keepIdea(gift))
    button.ariaLabel = `Garder pour ${board.nextChristmas} : ${gift.label}`
    actions.append(button)
  }
  if (actions.children.length) line.append(actions)
  return line
}

/**
 * Creates the list of the gifts of the other years, folded.
 * @param {object} row Figures and gifts of the person.
 * @param {object} board Data and actions of the page.
 * @returns {HTMLElement | string} Foldable list, or an empty text.
 */
function createPastGifts(row, board) {
  const gifts = row.gifts
    .filter(({ year }) => year !== board.year)
    .toSorted((first, second) => second.year - first.year)
  if (!gifts.length) return ''
  const details = createElement(
    'details',
    { open: board.isSearching || board.openPeople.has(row.person) },
    createElement('summary', {}, `Autres Noëls (${gifts.length})`),
    createElement('ul', {}, ...gifts.map((gift) => createGiftLine(gift, board, true))),
  )
  const averages = [
    [row.averageOffered, 'offerts'],
    [row.averageReceived, 'reçus'],
  ].filter(([average]) => average !== null)
  if (averages.length) {
    const text = averages.map(([average, verb]) => `${formatPrice(average)} ${verb}`).join(', ')
    details.append(createElement('p', { className: 'muted' }, `En moyenne par an : ${text}`))
  }
  details.addEventListener('toggle', () => {
    if (details.open) board.openPeople.add(row.person)
    else board.openPeople.delete(row.person)
  })
  return details
}

/**
 * Creates the budget of a person: bar, amounts, field, and suggestion from the average.
 * @param {object} row Figures and gifts of the person.
 * @param {number} index Rank of the card.
 * @param {object} board Data and actions of the page.
 * @returns {HTMLElement} Budget block.
 */
function createBudget(row, index, board) {
  const input = createElement('input', {
    id: `budget-person-${index}`,
    type: 'number',
    min: 0,
    max: 100000,
    step: 0.01,
    placeholder: 'budget',
    value: row.budget ?? '',
    ariaLabel: `Budget pour ${row.person}, en euros`,
  })
  input.addEventListener('change', () => board.recordBudget(row.person, input))
  const spent = createElement(
    'p',
    { className: 'budget-line' },
    createElement('strong', {}, formatPrice(row.spent)),
    ' dépensés sur ',
    input,
    ' €',
  )
  const remaining = createElement('p', { className: row.remaining < 0 ? 'overrun-text' : 'muted' })
  remaining.append(describeRemaining(row.remaining))
  const block = createElement(
    'div',
    { className: 'person-budget' },
    createElement('div', { className: 'summary-line' }, spent, remaining),
    createBudgetBar(row),
  )
  if (row.unpricedCount) block.append(createElement('p', { className: 'muted' }, `+ ${row.unpricedCount} sans prix`))
  const suggestion = Math.round(row.averageOffered ?? 0)
  if (row.budget === null && suggestion) {
    const accept = () => board.setPersonBudget(row.person, suggestion)
    block.append(createButton(`Budget de ${formatPrice(suggestion)}, votre moyenne`, 'small', accept))
  }
  return block
}

/**
 * Creates the card of a person.
 * @param {object} row Figures and gifts of the person.
 * @param {number} index Rank of the card.
 * @param {object} board Data and actions of the page.
 * @returns {HTMLElement} Card.
 */
export function createPersonCard(row, index, board) {
  const stage = getStage(row, board.year)
  const gifts = row.gifts
    .filter(({ year }) => year === board.year)
    .toSorted((first, second) => STATUS_ORDER.indexOf(first.status) - STATUS_ORDER.indexOf(second.status))
  const addButton = createButton('+ Ajouter', 'small', () => board.addGift(row.person))
  addButton.ariaLabel = `Ajouter un cadeau pour ${row.person}`
  const renameButton = createButton('✎', 'icon rename', () => board.renamePerson(row.person))
  renameButton.ariaLabel = `Renommer ${row.person}`
  renameButton.title = 'Renommer'
  return createElement(
    'section',
    { className: 'panel person-card' },
    createElement(
      'header',
      {},
      createElement('span', { className: 'avatar', ariaHidden: 'true' }, row.person.charAt(0).toLocaleUpperCase('fr')),
      createElement('h3', {}, row.person),
      renameButton,
      createElement('span', { className: `badge ${stage}` }, STAGE_NAMES[stage]),
    ),
    createBudget(row, index, board),
    createElement('ul', {}, ...gifts.map((gift) => createGiftLine(gift, board, false))),
    addButton,
    createPastGifts(row, board),
  )
}
