/* Family page: children, settings and backup. */

import { remindBackup } from '../backup-reminder.js'
import { DAYS_AFTER_BACKUP, hasData, planReminder } from '../core/backup.js'
import { getSeason } from '../core/calendar.js'
import { COMFORT_OPTIONS } from '../core/comfort.js'
import { INTERESTS, SUBJECT_ORDER } from '../core/exercise.js'
import { changeParentCode, formatRecoveryCode } from '../core/parent-code.js'
import { listPlayedSeasons } from '../core/report.js'
import { COLORS, cleanChild, cleanState } from '../core/state.js'
import { NATIVITY, THEMES } from '../core/themes.js'
import { CRIB_FIGURES, drawCrib } from '../film/crib.js'
import { confirmOnClick, createButton, createElement, getElement, showNotice } from '../page.js'
import { startParentPage } from '../parent-gate.js'
import { eraseState, saveState } from '../storage.js'
import { findLocalVoice, onVoicesChange } from '../film/narrator.js'
import { drawShot } from '../film/scene.js'
import { downloadFile } from './film-view.js'
import { openReport, prepareReport } from './report-dialog.js'

const TEXT_FIELDS = [
  'name',
  'interest',
  'color',
  'theme',
  'favorite',
  'finalMessage',
  'achievement',
  'message',
  'signature',
]
const PREVIEW_TIME = 2
const PREVIEW_SHOT = {
  backdrop: 'village',
  actors: [
    { name: 'tree', x: 560, y: 600, scale: 1.1, motion: 'still' },
    { name: 'elf', x: 370, y: 610, scale: 1.1, motion: 'still' },
  ],
}
const LEVEL_NAMES = ['', 'CP', 'CE1', 'CE2', 'CM1', 'CM2']

let state
let editedChildId = ''

/**
 * Saves the family.
 * @param {string} message Confirmation to display.
 */
async function save(message) {
  try {
    await saveState(state)
    showNotice(message)
  } catch {
    showNotice('L’enregistrement a échoué. Vérifiez que l’application est toujours ouverte.')
  }
}

/** Displays a preview of the chosen theme, and the choice that only concerns the Nativity. */
function displayTheme() {
  const theme = getElement('child-theme').value
  const look = {
    theme,
    color: COLORS[getElement('child-color').value].value,
    interest: getElement('child-interest').value,
  }
  const context = getElement('theme-preview').getContext('2d')
  const isNativity = theme === NATIVITY
  if (isNativity) drawCrib(context, CRIB_FIGURES.length, look)
  else drawShot(context, PREVIEW_SHOT, PREVIEW_TIME, 0.5, look)
  getElement('final-message-field').hidden = !isNativity
  getElement('theme-help').textContent = isNativity
    ? 'Une histoire à part, de l’Annonciation à la naissance de Jésus, et une crèche qui se complète chaque jour.'
    : 'La même histoire de Noël, avec les décors, les couleurs et les costumes du thème.'
}

/**
 * Fills the form with a child, or empties it for a new one.
 * @param {object} [child] Child to modify.
 */
function fillChildForm(child) {
  editedChildId = child?.id ?? ''
  getElement('child-form').reset()
  getElement('child-form-title').textContent = child ? `Modifier ${child.name}` : 'Ajouter un enfant'
  getElement('child-cancel').hidden = !child
  if (!child) {
    displayTheme()
    return
  }
  for (const field of TEXT_FIELDS) getElement(`child-${field}`).value = child[field]
  getElement('child-level').value = child.level
  for (const subject of SUBJECT_ORDER) getElement(`level-${subject}`).value = child.subjectLevels[subject]
  for (const option of Object.keys(COMFORT_OPTIONS)) getElement(`comfort-${option}`).checked = child.comfort[option]
  displayTheme()
  getElement('child-name').focus()
}

/**
 * Creates the card of a child.
 * @param {object} child Profile.
 * @returns {HTMLElement} Card.
 */
function createChildCard(child) {
  const doors = Object.values(child.seasons[getSeason(new Date())] ?? {})
  const finishedCount = doors.filter((door) => door.finished).length
  const removeButton = createButton('Supprimer', 'small danger', () => {})
  confirmOnClick(removeButton, () => {
    state.children = state.children.filter(({ id }) => id !== child.id)
    if (state.activeChildId === child.id) state.activeChildId = state.children[0]?.id ?? ''
    if (editedChildId === child.id) fillChildForm()
    displayChildren()
    save(`Le calendrier de ${child.name} est supprimé.`)
  })
  const editButton = createButton('Modifier', 'small', () => fillChildForm(child))
  const actions = createElement('div', { className: 'actions' }, editButton, removeButton)
  if (listPlayedSeasons(child.seasons).length) {
    actions.prepend(createButton('Voir le bilan', 'small', () => openReport(child)))
  }
  const card = createElement(
    'article',
    { className: 'panel' },
    createElement('h3', {}, child.name),
    createElement('p', { className: 'muted' }, `${LEVEL_NAMES[child.level]} · ${THEMES[child.theme].label}`),
    createElement('p', { className: 'muted' }, `${finishedCount} cases terminées sur 24`),
    actions,
  )
  card.dataset.color = child.color
  return card
}

/** Displays the children. */
function displayChildren() {
  const cards = state.children.map(createChildCard)
  const empty = createElement('p', { className: 'muted' }, 'Aucun enfant pour l’instant : créez un premier calendrier.')
  getElement('child-list').replaceChildren(...(cards.length ? cards : [empty]))
}

/**
 * Reads several fields of the form.
 * @param {string[]} names Names of the fields.
 * @param {(name: string) => unknown} read Function that reads one field.
 * @returns {object} Values by name.
 */
function readFields(names, read) {
  return Object.fromEntries(names.map((name) => [name, read(name)]))
}

/**
 * Records the child described in the form.
 * @param {SubmitEvent} event Submission of the form.
 */
function saveChild(event) {
  event.preventDefault()
  const existing = state.children.find(({ id }) => id === editedChildId)
  const entries = TEXT_FIELDS.map((field) => [field, getElement(`child-${field}`).value])
  const child = cleanChild({
    ...existing,
    ...Object.fromEntries(entries),
    level: Number(getElement('child-level').value),
    subjectLevels: readFields(SUBJECT_ORDER, (subject) => Number(getElement(`level-${subject}`).value)),
    comfort: readFields(Object.keys(COMFORT_OPTIONS), (option) => getElement(`comfort-${option}`).checked),
  })
  if (!child.name) return
  if (existing) state.children[state.children.indexOf(existing)] = child
  else state.children.push(child)
  state.activeChildId = child.id
  fillChildForm()
  displayChildren()
  save(`Le calendrier de ${child.name} est prêt.`)
}

/** Displays the settings, with the recovery code to write down. */
function displaySettings() {
  const { pace, parentCode, recoveryCode } = state.settings
  getElement('settings-pace').value = pace
  getElement('settings-code').value = parentCode
  getElement('settings-recovery').hidden = !recoveryCode
  getElement('settings-recovery-code').textContent = formatRecoveryCode(recoveryCode)
}

/**
 * Records the settings.
 * @param {SubmitEvent} event Submission of the form.
 */
function saveSettings(event) {
  event.preventDefault()
  const settings = { ...state.settings, pace: getElement('settings-pace').value }
  state.settings = changeParentCode(settings, getElement('settings-code').value)
  displaySettings()
  save('Réglages enregistrés.')
}

/** Downloads the data of the family. */
function exportBackup() {
  const today = new Date()
  state.settings.nextReminder = planReminder(today, DAYS_AFTER_BACKUP)
  const file = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  downloadFile(file, `noel-en-famille-${today.toLocaleDateString('sv')}.json`)
  save('Sauvegarde téléchargée. Rangez ce fichier dans un endroit sûr : il contient les prénoms et les cadeaux.')
}

/**
 * Replaces the data of the family.
 * @param {object} imported Clean state read from a backup.
 */
function restore(imported) {
  state = imported
  state.settings.nextReminder = planReminder(new Date(), DAYS_AFTER_BACKUP)
  display()
  save('Sauvegarde restaurée. Vos calendriers et vos cadeaux sont de retour.')
}

/** Reads the chosen backup, and asks before replacing existing data. */
async function importBackup() {
  const input = getElement('backup-import')
  let imported = null
  try {
    imported = cleanState(JSON.parse(await input.files[0].text()), new Date())
  } catch {
    // The message below also covers a file that is not JSON.
  }
  input.value = ''
  if (!imported) {
    showNotice('Ce fichier n’est pas une sauvegarde de « Noël en famille ».')
    return
  }
  if (!hasData(state)) {
    restore(imported)
    return
  }
  const replace = createButton('Remplacer mes données', 'small danger', () => restore(imported))
  showNotice('Cette sauvegarde va remplacer les données actuelles. Rien n’est encore modifié.', replace)
}

/** Erases everything, then starts again from an empty page. */
async function erase() {
  await eraseState()
  location.reload()
}

/** Displays the current data in the whole page. */
function display() {
  displayChildren()
  fillChildForm()
  displaySettings()
}

/**
 * Fills a list of choices.
 * @param {string} id Identifier of the list.
 * @param {Record<string, {label: string}>} choices Choices by key.
 */
function fillSelect(id, choices) {
  const options = Object.entries(choices).map(([value, { label }]) => createElement('option', { value }, label))
  getElement(id).replaceChildren(...options)
}

/** Tells parents when this device cannot read aloud. */
function displayVoiceHelp() {
  getElement('voice-help').hidden = Boolean(findLocalVoice())
}

startParentPage((loadedState) => {
  state = loadedState
  prepareReport(LEVEL_NAMES)
  fillSelect('child-interest', INTERESTS)
  fillSelect('child-color', COLORS)
  fillSelect('child-theme', THEMES)
  display()
  displayVoiceHelp()
  onVoicesChange(displayVoiceHelp)
  remindBackup(state)
  if (location.hash) getElement(location.hash.slice(1))?.scrollIntoView()
  getElement('child-form').addEventListener('submit', saveChild)
  for (const field of ['theme', 'color', 'interest'])
    getElement(`child-${field}`).addEventListener('change', displayTheme)
  getElement('child-cancel').addEventListener('click', () => fillChildForm())
  getElement('settings-form').addEventListener('submit', saveSettings)
  getElement('backup-export').addEventListener('click', exportBackup)
  getElement('backup-import').addEventListener('change', importBackup)
  confirmOnClick(getElement('backup-erase'), erase)
})
