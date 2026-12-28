/* Calendar page: board of doors, then exercise and film of the chosen door. */

import { remindBackup } from '../backup-reminder.js'
import { cleanComfort } from '../core/comfort.js'
import { DATED_PACE, DOOR_COUNT, getSeason, isDoorAvailable, shuffleDoors } from '../core/calendar.js'
import {
  QUESTIONS_IN_CALM_MODE,
  QUESTIONS_PER_DOOR,
  adaptLevel,
  findQuestion,
  getSubject,
  personalise,
  pickQuestions,
} from '../core/exercise.js'
import { COLORS } from '../core/state.js'
import { buildNativityFinale, buildSantaFilm } from '../core/story.js'
import { DEFAULT_THEME, NATIVITY, describeProgress } from '../core/themes.js'
import { CRIB_FIGURES, drawCrib } from '../film/crib.js'
import { FILM_HEIGHT, FILM_WIDTH } from '../film/sky.js'
import { findLocalVoice, stopSpeaking } from '../film/narrator.js'
import { drawShot } from '../film/scene.js'
import { createButton, createElement, getElement, showNotice, startPage } from '../page.js'
import { saveState } from '../storage.js'
import { runExercise } from './exercise-view.js'
import { showFilm } from './film-view.js'

const COMFORT_ATTRIBUTES = {
  readAloud: 'data-read-aloud',
  largeText: 'data-large-text',
  calm: 'data-calm',
  colorBlind: 'data-color-blind',
}
const THUMBNAIL_WIDTH = 320
const THUMBNAIL_TIME = 2
const WELCOME_SHOT = {
  backdrop: 'village',
  actors: [
    { name: 'darkTree', x: 640, y: 600, scale: 1.1, motion: 'still' },
    { name: 'elf', x: 430, y: 610, scale: 1, motion: 'still' },
    { name: 'snowman', x: 860, y: 610, scale: 0.9, motion: 'still' },
  ],
}

let state
let catalog
let films
let nativityFilms
let child
let doors
let stopFilm = () => {}

/**
 * Selects a child and its doors of the season.
 * @param {string} childId Identifier of the child.
 */
function selectChild(childId) {
  state.activeChildId = childId
  child = state.children.find(({ id }) => id === childId)
  doors = child.seasons[getSeason(new Date())] ??= {}
  document.body.dataset.color = child.color
  document.body.dataset.theme = child.theme
  for (const [option, isOn] of Object.entries(child.comfort))
    document.documentElement.toggleAttribute(COMFORT_ATTRIBUTES[option], isOn)
}

/**
 * Gives the tastes of the child, in the form expected by the drawings.
 * @returns {{color: string, interest: string, theme: string, comfort: object}} Tastes and comfort settings.
 */
function getLook() {
  return { color: COLORS[child.color].value, interest: child.interest, theme: child.theme, comfort: child.comfort }
}

/**
 * Gives the film of a door, completed with the child's first name and tastes.
 * @param {number} day Door number.
 * @returns {object} Film to play.
 */
function getFilm(day) {
  const isNativity = child.theme === NATIVITY
  const film = (isNativity ? nativityFilms : films)[day]
  if (day === DOOR_COUNT) {
    if (isNativity) return buildNativityFinale(film, child, doors, catalog.subjects)
    return buildSantaFilm(child, doors, catalog.subjects)
  }
  const shots = film.shots.map((shot) => ({
    ...shot,
    captions: shot.captions.map((caption) => personalise(caption, child)),
  }))
  return { ...film, shots }
}

/**
 * Lists the finished doors.
 * @returns {Set<number>} Door numbers.
 */
function getFinishedDays() {
  return new Set(
    Object.keys(doors)
      .map(Number)
      .filter((day) => doors[day].finished),
  )
}

/**
 * Draws a small picture of the film of a finished door.
 * @param {number} day Door number.
 * @returns {HTMLCanvasElement} Picture.
 */
function createThumbnail(day) {
  const height = (THUMBNAIL_WIDTH * FILM_HEIGHT) / FILM_WIDTH
  const canvas = createElement('canvas', { width: THUMBNAIL_WIDTH, height })
  const context = canvas.getContext('2d')
  context.scale(THUMBNAIL_WIDTH / FILM_WIDTH, THUMBNAIL_WIDTH / FILM_WIDTH)
  drawShot(context, getFilm(day).shots.at(-1), THUMBNAIL_TIME, 0.5, getLook())
  return canvas
}

/**
 * Creates a door of the board.
 * @param {number} day Door number.
 * @param {Set<number>} finishedDays Finished doors.
 * @returns {HTMLElement} List item with the door.
 */
function createDoor(day, finishedDays) {
  const isFinished = finishedDays.has(day)
  const isAvailable = isDoorAvailable(day, state.settings.pace, finishedDays, new Date())
  const status = isFinished ? 'finished' : isAvailable ? 'available' : 'locked'
  const statusText = { finished: 'terminée', available: 'à ouvrir', locked: 'pas encore disponible' }[status]
  const door = createElement('button', {
    type: 'button',
    className: `door ${status}`,
    disabled: !isAvailable,
    ariaLabel: `Case ${day}, ${statusText}`,
  })
  door.dataset.day = day
  door.append(createElement('span', { className: 'door-number' }, String(day)))
  if (isFinished) {
    const { score, questionIds } = doors[day]
    const stars = '★'.repeat(score) + '☆'.repeat(questionIds.length - score)
    door.prepend(createThumbnail(day))
    door.append(createElement('span', { className: 'door-stars' }, stars))
  } else if (isAvailable) door.append(createElement('span', { className: 'door-label' }, 'Ouvrir'))
  door.addEventListener('click', () => openDoor(day))
  return createElement('li', {}, door)
}

/**
 * Displays the crib of the Nativity theme, which grows with the finished doors.
 * @param {number} count Number of finished doors.
 */
function displayCrib(count) {
  const crib = getElement('crib')
  crib.hidden = child.theme !== NATIVITY
  if (crib.hidden) return
  drawCrib(getElement('crib-picture').getContext('2d'), count, getLook())
  const labels = CRIB_FIGURES.slice(0, count).map(({ label }) => label)
  getElement('crib-text').textContent = labels.length
    ? `Dernière figure arrivée : ${labels.at(-1)}.`
    : 'La première figure arrivera avec la première case.'
  getElement('crib-picture').ariaLabel = `Crèche avec ${labels.join(', ') || 'un paysage vide'}`
}

/** Displays the child's name, the progress and the doors. */
function displayBoard() {
  const finishedDays = getFinishedDays()
  const isDated = state.settings.pace === DATED_PACE
  getElement('calendar-title').textContent = `Le calendrier de ${child.name}`
  getElement('calendar-help').textContent = isDated
    ? 'Une nouvelle case s’ouvre chaque jour de décembre.'
    : 'Terminez une case pour ouvrir la suivante.'
  getElement('sparks-label').textContent = describeProgress(child.theme, finishedDays.size, DOOR_COUNT)
  getElement('sparks-progress').value = finishedDays.size
  displayCrib(finishedDays.size)
  getElement('board').replaceChildren(...shuffleDoors(child.id).map((day) => createDoor(day, finishedDays)))
}

/** Displays the buttons that switch from one child to another. */
function displaySwitcher() {
  const buttons = state.children.map(({ id, name }) => {
    const button = createButton(name, id === child.id ? 'primary small' : 'small', () => {
      selectChild(id)
      save()
      displaySwitcher()
      displayBoard()
    })
    button.ariaPressed = String(id === child.id)
    return button
  })
  getElement('child-switcher').replaceChildren(...(buttons.length > 1 ? buttons : []))
}

/** Saves the progress, and tells the family if it failed. */
async function save() {
  try {
    await saveState(state)
  } catch {
    showNotice('Votre progression n’a pas pu être enregistrée. Vérifiez que l’application est toujours ouverte.')
  }
}

/**
 * Chooses the questions of a door at its first opening, and keeps them afterwards.
 * @param {number} day Door number.
 * @returns {object[]} Questions to ask.
 */
function prepareQuestions(day) {
  const count = child.comfort.calm ? QUESTIONS_IN_CALM_MODE : QUESTIONS_PER_DOOR
  const known = doors[day]?.questionIds.map((id) => findQuestion(catalog, id)).filter(Boolean) ?? []
  if (known.length === count) return known
  const subject = getSubject(day)
  const level = adaptLevel(child.subjectLevels[subject] || child.level, subject, doors)
  const seenIds = new Set(
    Object.values(child.seasons).flatMap((season) => Object.values(season).flatMap((door) => door.questionIds)),
  )
  const questionIds = pickQuestions(catalog.questions[subject][level], seenIds, Math.random, count)
  doors[day] = { questionIds, finished: false, score: 0 }
  save()
  return questionIds.map((id) => findQuestion(catalog, id))
}

/**
 * Displays the film of a door.
 * @param {number} day Door number.
 */
function displayFilm(day) {
  const film = getFilm(day)
  getElement('door-title').textContent = film.title
  stopFilm = showFilm(getElement('door-content'), film, getLook())
}

/**
 * Opens a door: the exercise first, then the film.
 * @param {number} day Door number.
 */
async function openDoor(day) {
  getElement('door-dialog').showModal()
  if (doors[day]?.finished) {
    displayFilm(day)
    return
  }
  getElement('door-title').textContent = `Case ${day} · ${catalog.subjects[getSubject(day)]}`
  const questions = prepareQuestions(day)
  const door = doors[day]
  door.score = await runExercise(getElement('door-content'), questions, child)
  door.finished = true
  save()
  displayBoard()
  displayFilm(day)
}

/** Stops the film and empties the dialog when it closes. */
function closeDoor() {
  stopFilm()
  stopSpeaking()
  stopFilm = () => {}
  getElement('door-content').replaceChildren()
}

/**
 * Downloads a JSON file of the site.
 * @param {string} address Relative address.
 * @returns {Promise<object>} Content of the file.
 */
async function fetchJson(address) {
  const response = await fetch(address)
  if (!response.ok) throw new Error(`${address}: ${response.status}`)
  return response.json()
}

startPage(async (loadedState) => {
  state = loadedState
  if (!state.children.length) {
    const look = { color: COLORS.raspberry.value, interest: 'space', theme: DEFAULT_THEME, comfort: cleanComfort() }
    drawShot(getElement('welcome-picture').getContext('2d'), WELCOME_SHOT, THUMBNAIL_TIME, 0.5, look)
    getElement('welcome').hidden = false
    return
  }
  ;[catalog, films, nativityFilms] = await Promise.all(
    ['data/exercises.json', 'static/data/films.json', 'static/data/nativity.json'].map(fetchJson),
  )
  selectChild(state.activeChildId)
  findLocalVoice()
  remindBackup(state)
  displaySwitcher()
  displayBoard()
  getElement('calendar').hidden = false
  getElement('door-close').addEventListener('click', () => getElement('door-dialog').close())
  getElement('door-dialog').addEventListener('close', closeDoor)
})
