/* Display of an exercise: one question at a time, with a hint and then the explanation. */

import { toSpeech } from '../core/comfort.js'
import { isRightAnswer, personalise } from '../core/exercise.js'
import { findLocalVoice, speak } from '../film/narrator.js'
import { createButton, createElement } from '../page.js'

const TRIES_BEFORE_EXPLANATION = 2

/**
 * Shuffles a copy of a list.
 * @param {string[]} list List to shuffle.
 * @returns {string[]} Shuffled copy.
 */
function shuffle(list) {
  return list
    .map((value) => ({ value, rank: Math.random() }))
    .toSorted((first, second) => first.rank - second.rank)
    .map(({ value }) => value)
}

/**
 * Creates the buttons of a multiple choice question.
 * @param {object} question The question.
 * @param {(answer: string) => boolean} submit Checks the answer.
 * @returns {HTMLElement} Buttons.
 */
function createChoices(question, submit) {
  const buttons = shuffle(question.options).map((option) =>
    createButton(option, '', ({ currentTarget }) => {
      if (submit(option)) return
      currentTarget.classList.add('wrong')
      currentTarget.prepend('✗ ')
      currentTarget.disabled = true
    }),
  )
  return createElement('div', { className: 'options' }, ...buttons)
}

/**
 * Creates the field of a question answered by typing.
 * @param {object} question The question.
 * @param {(answer: string) => boolean} submit Checks the answer.
 * @returns {HTMLElement} Form.
 */
function createInput(question, submit) {
  const isNumber = /^\d+$/.test(question.answer)
  const input = createElement('input', { required: true, autocomplete: 'off', ariaLabel: 'Votre réponse' })
  input.inputMode = isNumber ? 'numeric' : 'text'
  const form = createElement(
    'form',
    { className: 'answer-form' },
    input,
    createElement('button', { className: 'button primary' }, 'Valider'),
  )
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!submit(input.value)) input.select()
  })
  return form
}

/**
 * Creates the pieces of a question where letters or words must be put in order.
 * @param {object} question The question.
 * @param {(answer: string) => boolean} submit Checks the answer.
 * @returns {HTMLElement} Pieces and answer line.
 */
function createPieces(question, submit) {
  const answerLine = createElement('div', {
    className: 'pieces answer-line',
    role: 'group',
    ariaLabel: 'Votre réponse',
  })
  const reserve = createElement('div', { className: 'pieces', role: 'group', ariaLabel: 'À remettre dans l’ordre' })
  const pieces = question.options.map((option) =>
    createButton(option, '', ({ currentTarget }) => {
      const destination = currentTarget.parentElement === reserve ? answerLine : reserve
      destination.append(currentTarget)
      currentTarget.focus()
      if (reserve.childElementCount) return
      submit(Array.from(answerLine.children, (piece) => piece.textContent).join(question.separator))
    }),
  )
  reserve.append(...pieces)
  const help = createElement('p', { className: 'muted' }, 'Cliquez sur un morceau pour le placer ou le reprendre.')
  return createElement('div', {}, answerLine, reserve, help)
}

const ANSWER_ZONES = { choice: createChoices, input: createInput, order: createPieces }

/**
 * Creates the text of a question, with a button that reads it aloud when the device can.
 * @param {object} question The question.
 * @param {object} child Profile of the child.
 * @returns {HTMLElement} Text and button.
 */
function createPrompt(question, child) {
  const prompt = personalise(question.prompt, child)
  const line = createElement('div', { className: 'question-line' })
  line.append(createElement('p', { className: 'question-prompt' }, prompt))
  if (!findLocalVoice()) return line
  // The voice is French: it would mispronounce choices in English.
  const isFrench = !question.id.startsWith('english')
  const choices = question.kind === 'choice' && isFrench ? ` ${question.options.join(', ')}.` : ''
  const read = () => speak(toSpeech(prompt + choices))
  line.append(createButton('Écouter', 'small', read))
  if (child.comfort.readAloud) read()
  return line
}

/**
 * Creates the area that comments on the answers.
 * @param {object} child Profile of the child.
 * @returns {{element: HTMLElement, show: (kind: string, text: string) => void}} Area, and function that fills it.
 */
function createFeedback(child) {
  const element = createElement('p', { role: 'status' })
  const signs = { right: '✓', hint: '➜' }
  const show = (kind, text) => {
    element.className = `feedback ${kind}`
    element.textContent = `${signs[kind]} ${text}`
    if (child.comfort.readAloud) speak(toSpeech(text))
  }
  return { element, show }
}

/**
 * Displays one question until it is solved or explained.
 * @param {HTMLElement} container Where to display it.
 * @param {object} question The question.
 * @param {object} child Profile of the child.
 * @param {string} progress Text such as "Question 1 sur 3".
 * @returns {Promise<boolean>} True when the first answer was right.
 */
function askQuestion(container, question, child, progress) {
  return new Promise((resolve) => {
    const feedback = createFeedback(child)
    let tries = 0
    const conclude = (isRight) => {
      const opening = isRight ? 'Bravo !' : 'Voici la réponse :'
      feedback.show(isRight ? 'right' : 'hint', `${opening} ${question.explanation}`)
      zone.inert = true
      const next = createButton('Continuer', 'primary', () => resolve(isRight && tries === 1))
      container.append(createElement('div', { className: 'actions' }, next))
      next.focus()
    }
    const submit = (answer) => {
      tries += 1
      const isRight = isRightAnswer(question, answer)
      if (isRight || tries >= TRIES_BEFORE_EXPLANATION) conclude(isRight)
      else feedback.show('hint', `Pas encore. Un indice : ${personalise(question.hint, child)}`)
      return isRight
    }
    const zone = ANSWER_ZONES[question.kind](question, submit)
    const position = createElement('p', { className: 'muted' }, progress)
    container.replaceChildren(position, createPrompt(question, child), zone, feedback.element)
    zone.querySelector('button, input').focus()
  })
}

/**
 * Runs a whole exercise.
 * @param {HTMLElement} container Where to display it.
 * @param {object[]} questions Questions to ask.
 * @param {object} child Profile of the child.
 * @returns {Promise<number>} Number of right answers at the first try.
 */
export async function runExercise(container, questions, child) {
  const exercise = createElement('div', { className: 'exercise' })
  container.replaceChildren(exercise)
  let score = 0
  for (const [rank, question] of questions.entries()) {
    const progress = `Question ${rank + 1} sur ${questions.length}`
    if (await askQuestion(exercise, question, child, progress)) score += 1
  }
  return score
}
