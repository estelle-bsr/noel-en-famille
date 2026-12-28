/* Film player: play, pause, reading aloud and recording. */

import { FILM_HEIGHT, FILM_WIDTH } from '../film/sky.js'
import { startMusic } from '../film/music.js'
import { findLocalVoice, speak, stopSpeaking } from '../film/narrator.js'
import { findVideoFormat, startRecording } from '../film/recorder.js'
import { buildTimeline, drawFrame } from '../film/scene.js'
import { createButton, createElement } from '../page.js'

const LONGEST_FRAME = 0.1
const CALM_LOUDNESS = 0.3

/** Player of one film. */
class FilmPlayer {
  /**
   * Prepares the player.
   * @param {object} film Personalised film.
   * @param {{color: string, interest: string, comfort: object}} look Tastes and comfort settings of the child.
   */
  constructor(film, look) {
    this.film = film
    this.look = look
    this.timeline = buildTimeline(film, look.comfort.calm)
    this.duration = this.timeline.at(-1).end
    this.canvas = createElement('canvas', {
      width: FILM_WIDTH,
      height: FILM_HEIGHT,
      role: 'img',
      ariaLabel: film.title,
    })
    this.context = this.canvas.getContext('2d')
    this.progress = createElement('progress', { max: this.duration, value: 0, ariaLabel: 'Avancement du film' })
    this.playButton = createButton('▶ Lire', 'primary', () => (this.isPlaying ? this.pause() : this.play()))
    this.narration = createElement('input', { type: 'checkbox', checked: look.comfort.readAloud })
    this.time = 0
    this.isPlaying = false
    this.draw()
  }

  /** Draws the current frame. */
  draw() {
    // The very first frame is black because of the opening fade: the poster shows a later one.
    const shownTime = this.isPlaying || this.time ? this.time : 1
    drawFrame(this.context, this.timeline, shownTime, this.look)
    this.progress.value = this.time
  }

  /** Starts or resumes the film. */
  play() {
    this.isPlaying = true
    this.playButton.textContent = '❚❚ Pause'
    if (this.music) this.music.audio.resume()
    else this.music = startMusic(this.film.melody, this.duration, this.look.comfort.calm ? CALM_LOUDNESS : 1)
    this.lastFrame = performance.now()
    this.frameRequest = requestAnimationFrame((now) => this.advance(now))
  }

  /** Pauses the film. */
  pause() {
    this.isPlaying = false
    this.playButton.textContent = '▶ Lire'
    cancelAnimationFrame(this.frameRequest)
    this.music?.audio.suspend()
    stopSpeaking()
  }

  /** Goes back to the beginning, without playing. */
  rewind() {
    this.pause()
    this.music?.audio.close()
    this.music = undefined
    this.caption = undefined
    this.time = 0
  }

  /**
   * Moves the film forward by the time elapsed since the last frame.
   * @param {number} now Current time in milliseconds.
   */
  advance(now) {
    this.time += Math.min(LONGEST_FRAME, (now - this.lastFrame) / 1000)
    this.lastFrame = now
    if (this.time >= this.duration) {
      this.rewind()
      this.playButton.textContent = '↻ Revoir'
      this.onEnd?.()
      return
    }
    const { caption } = this.timeline.find(({ end }) => this.time < end)
    if (caption !== this.caption && this.narration.checked) speak(caption)
    this.caption = caption
    this.draw()
    this.frameRequest = requestAnimationFrame((next) => this.advance(next))
  }

  /**
   * Plays the film from the beginning while recording it.
   * @returns {Promise<Blob>} The video.
   */
  record() {
    this.rewind()
    this.play()
    const finish = startRecording(this.canvas, this.music)
    return new Promise((resolve) => {
      this.onEnd = () => {
        this.onEnd = undefined
        resolve(finish())
      }
    })
  }
}

/**
 * Downloads a file created by the page.
 * @param {Blob} file Content.
 * @param {string} name File name.
 */
export function downloadFile(file, name) {
  const link = createElement('a', { href: URL.createObjectURL(file), download: name })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/**
 * Creates the button that saves the film as a video.
 * @param {FilmPlayer} player Player of the film.
 * @returns {HTMLButtonElement} Button.
 */
function createRecordButton(player) {
  const { extension } = findVideoFormat()
  return createButton('Enregistrer la vidéo', '', async ({ currentTarget }) => {
    currentTarget.disabled = true
    player.playButton.disabled = true
    currentTarget.textContent = 'Enregistrement pendant la lecture…'
    const name = player.film.title.replaceAll(/[^\p{Letter}\p{Number}]+/gu, '-')
    downloadFile(await player.record(), `${name}.${extension}`)
    currentTarget.disabled = false
    player.playButton.disabled = false
    currentTarget.textContent = 'Enregistrer la vidéo'
  })
}

/**
 * Displays a film.
 * @param {HTMLElement} container Where to display it.
 * @param {object} film Personalised film.
 * @param {{color: string, interest: string, comfort: object}} look Tastes and comfort settings of the child.
 * @returns {() => void} Function that stops the film.
 */
export function showFilm(container, film, look) {
  const player = new FilmPlayer(film, look)
  const actions = createElement('div', { className: 'actions' }, player.playButton)
  if (findVideoFormat()) actions.append(createRecordButton(player))
  const narrationChoice = createElement(
    'label',
    { hidden: !findLocalVoice() },
    player.narration,
    ' Lire les textes à voix haute',
  )
  const transcript = createElement(
    'details',
    {},
    createElement('summary', {}, 'Lire l’histoire'),
    ...player.timeline.map(({ caption }) => createElement('p', {}, caption)),
  )
  const view = createElement('div', { className: 'film' }, player.canvas, player.progress, actions, narrationChoice)
  view.append(transcript)
  container.replaceChildren(view)
  player.playButton.focus()
  return () => {
    player.onEnd = undefined
    player.rewind()
  }
}
