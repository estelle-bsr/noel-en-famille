/* Entrance of the pages reserved for parents: code, and reset when it is forgotten. */

import { changeParentCode, isRecoveryCode } from './core/parent-code.js'
import { confirmOnClick, getElement, showNotice, startPage } from './page.js'
import { saveState } from './storage.js'

const UNLOCKED_KEY = 'advent-calendar-unlocked'

/**
 * Removes the parents' code, then opens the page.
 * @param {object} state Data of the family.
 * @param {() => void} open Function that opens the page.
 * @param {string} message Confirmation to display.
 */
async function removeCode(state, open, message) {
  state.settings = changeParentCode(state.settings, '')
  try {
    await saveState(state)
  } catch {
    showNotice('Le code n’a pas pu être réinitialisé. Vérifiez que l’application est toujours ouverte.')
    return
  }
  open()
  showNotice(message)
}

/**
 * Prepares both ways of resetting the code: the recovery code, or giving up the gifts.
 * @param {object} state Data of the family.
 * @param {() => void} open Function that opens the page.
 */
function prepareReset(state, open) {
  getElement('recovery-form').addEventListener('submit', (event) => {
    event.preventDefault()
    if (isRecoveryCode(getElement('recovery-code').value, state.settings.recoveryCode)) {
      removeCode(state, open, 'Code supprimé. Choisissez-en un nouveau dans « Famille », partie « Réglages ».')
    } else getElement('recovery-error').textContent = 'Ce code de secours n’est pas le bon.'
  })
  confirmOnClick(getElement('recovery-erase'), () => {
    state.gifts = []
    state.budgets = []
    removeCode(state, open, 'Code, cadeaux et budgets supprimés. Les calendriers des enfants sont intacts.')
  })
}

/**
 * Displays a page reserved for parents, after the code if there is one.
 * @param {(state: object) => void} display Function that fills the page.
 */
export function startParentPage(display) {
  startPage((state) => {
    const open = () => {
      getElement('parent-gate').hidden = true
      getElement('parent-content').hidden = false
      display(state)
    }
    const { parentCode } = state.settings
    if (!parentCode || sessionStorage.getItem(UNLOCKED_KEY)) {
      open()
      return
    }
    getElement('parent-gate').hidden = false
    prepareReset(state, open)
    getElement('gate-form').addEventListener('submit', (event) => {
      event.preventDefault()
      if (getElement('gate-code').value === parentCode) {
        sessionStorage.setItem(UNLOCKED_KEY, 'yes')
        open()
      } else getElement('gate-error').textContent = 'Ce code n’est pas le bon.'
    })
  })
}
