/* Window where a gift is added, changed or removed, with live alerts. */

import { describeOverruns } from '../core/budget.js'
import { IDEA, RECEIVED, describeMatch, findRepeatedGifts } from '../core/gifts.js'
import { cleanGift } from '../core/state.js'
import { confirmOnClick, createElement, getElement } from '../page.js'

let state
let editedId = ''

/**
 * Reads the gift being typed.
 * @returns {{id: string, person: string, label: string, year: number, status: string, price: number | null}} Gift.
 */
function readForm() {
  const price = getElement('gift-price').value
  return {
    id: editedId,
    person: getElement('gift-person').value.trim(),
    label: getElement('gift-label').value,
    year: Number(getElement('gift-year').value),
    status: getElement('gift-form').elements.status.value,
    price: price === '' ? null : Number(price),
  }
}

/** Adapts the labels, and warns as soon as the gift being typed is a repetition or exceeds a budget. */
function displayForm() {
  const gift = readForm()
  const isReceived = gift.status === RECEIVED
  getElement('gift-person-label').textContent = isReceived ? 'De la part de qui ?' : 'Pour qui ?'
  getElement('gift-price-label').textContent = isReceived ? 'Valeur estimée, en euros' : 'Prix, en euros'
  const warnings = [...findRepeatedGifts(gift, state.gifts).map(describeMatch), ...describeOverruns(gift, state)]
  const alert = getElement('gift-alert')
  alert.replaceChildren(...warnings.map((warning) => createElement('p', {}, `⚠ ${warning}`)))
  alert.hidden = warnings.length === 0
  const action = editedId ? 'Enregistrer' : 'Ajouter'
  getElement('gift-submit').textContent = warnings.length ? `${action} quand même` : action
}

/**
 * Opens the window.
 * @param {{id?: string, person?: string, label?: string, year: number, status?: string, price?: number | null}} gift
 *   Recorded gift, or the first values of a new one.
 */
export function openGiftDialog(gift) {
  editedId = gift.id ?? ''
  getElement('gift-dialog-title').textContent = editedId ? 'Modifier le cadeau' : 'Ajouter un cadeau'
  getElement('gift-form').elements.status.value = gift.status ?? IDEA
  for (const field of ['person', 'label', 'year', 'price']) getElement(`gift-${field}`).value = gift[field] ?? ''
  getElement('gift-next').hidden = editedId !== ''
  getElement('gift-remove').hidden = editedId === ''
  displayForm()
  getElement('gift-dialog').showModal()
  getElement(gift.person ? 'gift-label' : 'gift-person').focus()
}

/**
 * Records the gift, then closes the window or prepares the next gift.
 * @param {SubmitEvent} event Submission of the form.
 * @param {() => void} refresh Function that saves the data and updates the page.
 */
function recordGift(event, refresh) {
  event.preventDefault()
  const gift = cleanGift(readForm())
  if (!gift.person || !gift.label) return
  if (editedId) state.gifts = state.gifts.map((other) => (other.id === editedId ? gift : other))
  else state.gifts.push(gift)
  refresh()
  if (event.submitter?.id !== 'gift-next') {
    getElement('gift-dialog').close()
    return
  }
  getElement('gift-label').value = ''
  getElement('gift-price').value = ''
  displayForm()
  getElement('gift-label').focus()
}

/**
 * Prepares the window.
 * @param {object} loadedState Data of the family.
 * @param {() => void} refresh Function that saves the data and updates the page.
 */
export function prepareGiftDialog(loadedState, refresh) {
  state = loadedState
  const form = getElement('gift-form')
  form.addEventListener('input', displayForm)
  form.addEventListener('submit', (event) => recordGift(event, refresh))
  getElement('gift-close').addEventListener('click', () => getElement('gift-dialog').close())
  confirmOnClick(getElement('gift-remove'), () => {
    state.gifts = state.gifts.filter(({ id }) => id !== editedId)
    getElement('gift-dialog').close()
    refresh()
  })
}
