/* Saving of the data: browser storage on the web, small local server in the downloaded edition. */

import { cleanState, createState } from './core/state.js'
import { createDemoState } from './core/demo.js'

const STORAGE_KEY = 'advent-calendar'
const DEMO_KEY = 'advent-calendar-demo'
const STATE_ADDRESS = 'api/state'
const QUIT_ADDRESS = 'api/quit'

let lastServerSave = Promise.resolve()
let pendingSaveCount = 0

/**
 * Tells whether the example family is displayed: nothing is then saved for good.
 * @returns {boolean} True in demonstration mode.
 */
export function isDemo() {
  return sessionStorage.getItem(DEMO_KEY) !== null
}

/**
 * Tells whether the page is served by the downloaded edition.
 * @returns {boolean} True for the downloaded edition.
 */
function isLocalEdition() {
  return document.documentElement.dataset.edition === 'local'
}

/** Starts the demonstration when the address ends with ?demo. */
function startRequestedDemo() {
  if (!new URLSearchParams(location.search).has('demo')) return
  sessionStorage.setItem(DEMO_KEY, JSON.stringify(createDemoState(new Date())))
  history.replaceState(null, '', location.pathname)
}

/** Leaves the demonstration and goes back to the real data. */
export function stopDemo() {
  sessionStorage.removeItem(DEMO_KEY)
  location.reload()
}

/**
 * Sends a request to the local server.
 * @param {string} method HTTP method.
 * @param {object} [state] Data to send.
 * @param {string} [address] Address of the request.
 * @returns {Promise<Response>} Successful answer of the server.
 */
async function callServer(method, state, address = STATE_ADDRESS) {
  const token = document.cookie.match(/csrftoken=([^;]+)/)?.[1] ?? ''
  const headers = { 'Content-Type': 'application/json', 'X-CSRFToken': token }
  const response = await fetch(address, { method, headers, body: state && JSON.stringify(state) })
  if (!response.ok) throw new Error(`The server answered ${response.status}`)
  return response
}

/**
 * Changes the data of the local server, one request at a time: an older state must never overwrite a newer one.
 * @param {string} method HTTP method.
 * @param {object} [state] Data to send.
 * @returns {Promise<void>} Settled once the server has answered.
 */
async function changeServerData(method, state) {
  pendingSaveCount += 1
  lastServerSave = lastServerSave.catch(() => {}).then(() => callServer(method, state))
  try {
    await lastServerSave
  } finally {
    pendingSaveCount -= 1
  }
}

/**
 * Reads the text saved in the browser, ignoring anything that is not JSON.
 * @param {Storage} storage Browser storage to read.
 * @param {string} key Key to read.
 * @returns {unknown} Document, or null.
 */
function readBrowser(storage, key) {
  try {
    return JSON.parse(storage.getItem(key))
  } catch {
    return null
  }
}

/**
 * Loads the data of the family.
 * @returns {Promise<object>} Clean state, new when nothing was saved.
 */
export async function loadState() {
  startRequestedDemo()
  const today = new Date()
  let saved
  if (isDemo()) saved = readBrowser(sessionStorage, DEMO_KEY)
  else if (isLocalEdition()) saved = (await (await callServer('GET')).json()).state
  else saved = readBrowser(localStorage, STORAGE_KEY)
  return cleanState(saved, today) ?? createState(today)
}

/**
 * Saves the data of the family.
 * @param {object} state Data to save.
 * @returns {Promise<void>} Settled once the data is saved.
 */
export async function saveState(state) {
  if (isDemo()) sessionStorage.setItem(DEMO_KEY, JSON.stringify(state))
  else if (isLocalEdition()) await changeServerData('PUT', state)
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

/**
 * Erases everything the family entered.
 * @returns {Promise<void>} Settled once the data is erased.
 */
export async function eraseState() {
  if (isDemo()) sessionStorage.removeItem(DEMO_KEY)
  else if (isLocalEdition()) await changeServerData('DELETE')
  else localStorage.removeItem(STORAGE_KEY)
}

/**
 * Stops the downloaded edition, once everything is saved.
 * @returns {Promise<void>} Settled once the server has agreed to stop.
 */
export async function quitApplication() {
  await lastServerSave.catch(() => {})
  await callServer('POST', undefined, QUIT_ADDRESS)
}

// The browser asks for a confirmation when the page is left before the end of a save.
addEventListener('beforeunload', (event) => {
  if (pendingSaveCount > 0) event.preventDefault()
})
