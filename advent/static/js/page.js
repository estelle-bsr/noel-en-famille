/* Tools shared by the pages: element creation, messages and demonstration banner. */

import { isDemo, loadState, stopDemo } from './storage.js'

const CONFIRMATION_DELAY = 4000

/**
 * Finds an element of the page from its identifier.
 * @param {string} id Identifier.
 * @returns {HTMLElement} The element.
 */
export function getElement(id) {
  return document.getElementById(id)
}

/**
 * Creates an element. Texts are never read as HTML.
 * @param {string} tag Tag name.
 * @param {object} [properties] Properties of the element.
 * @param {...(Node | string)} children Content.
 * @returns {HTMLElement} New element.
 */
export function createElement(tag, properties = {}, ...children) {
  const element = Object.assign(document.createElement(tag), properties)
  element.append(...children)
  return element
}

/**
 * Creates a button.
 * @param {string} label Text of the button.
 * @param {string} className Extra classes.
 * @param {(event: MouseEvent) => void} onClick Action.
 * @returns {HTMLButtonElement} New button.
 */
export function createButton(label, className, onClick) {
  const button = createElement('button', { type: 'button', className: `button ${className}`.trim() }, label)
  button.addEventListener('click', onClick)
  return button
}

/**
 * Asks for a second click before an irreversible action.
 * @param {HTMLButtonElement} button Button to protect.
 * @param {() => void} action Action to run after the confirmation.
 */
export function confirmOnClick(button, action) {
  const label = button.textContent
  let isArmed = false
  button.addEventListener('click', () => {
    if (isArmed) {
      action()
      return
    }
    isArmed = true
    button.textContent = 'Cliquez encore pour confirmer'
    setTimeout(() => {
      isArmed = false
      button.textContent = label
    }, CONFIRMATION_DELAY)
  })
}

/**
 * Displays a message above the page.
 * @param {string} message Text.
 * @param {...Node} actions Buttons shown next to the text.
 */
export function showNotice(message, ...actions) {
  const notice = getElement('notice')
  notice.replaceChildren(message, ...actions)
  notice.hidden = false
}

/**
 * Loads the data and displays the page, or explains what went wrong.
 * @param {(state: object) => void} display Function that fills the page.
 */
export async function startPage(display) {
  let state
  try {
    state = await loadState()
  } catch {
    showNotice('L’application ne répond plus. Relancez l’application, puis rechargez cette page.')
    return
  }
  if (isDemo()) {
    const leave = createButton('Quitter la démonstration', 'small', stopDemo)
    showNotice('Démonstration : rien ne sera conservé.', leave)
  }
  display(state)
}
