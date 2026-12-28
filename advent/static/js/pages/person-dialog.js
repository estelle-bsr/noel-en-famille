/* Window where a person is renamed, in every gift and every budget at once. */

import { renamePerson } from '../core/budget.js'
import { isSamePerson } from '../core/gifts.js'
import { getElement } from '../page.js'

let state
let currentName = ''

/** Warns before two cards become one. */
function displayWarning() {
  const newName = getElement('person-name').value
  const isMerged =
    !isSamePerson(newName, currentName) && state.gifts.some(({ person }) => isSamePerson(person, newName))
  getElement('person-warning').hidden = !isMerged
  getElement('person-submit').textContent = isMerged ? 'Réunir les deux cartes' : 'Enregistrer'
}

/**
 * Opens the window.
 * @param {string} person Current name.
 */
export function openPersonDialog(person) {
  currentName = person
  getElement('person-name').value = person
  displayWarning()
  getElement('person-dialog').showModal()
  getElement('person-name').select()
}

/**
 * Prepares the window.
 * @param {object} loadedState Data of the family.
 * @param {() => void} refresh Function that saves the data and updates the page.
 */
export function preparePersonDialog(loadedState, refresh) {
  state = loadedState
  getElement('person-name').addEventListener('input', displayWarning)
  getElement('person-close').addEventListener('click', () => getElement('person-dialog').close())
  getElement('person-form').addEventListener('submit', (event) => {
    event.preventDefault()
    const newName = getElement('person-name').value.trim()
    if (!newName) return
    Object.assign(state, renamePerson(state, currentName, newName))
    getElement('person-dialog').close()
    refresh()
  })
}
