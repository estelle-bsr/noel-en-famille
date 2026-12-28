/* Drawing of one frame of a film: a backdrop, moving actors and a subtitle. */

import { BACKDROPS } from './backdrops.js'
import * as characters from './characters.js'
import { drawWithCostume } from './costumes.js'
import { NATIVITY_OBJECTS } from './nativity-objects.js'
import { NATIVITY_PEOPLE } from './nativity-people.js'
import * as objects from './objects.js'
import { FILM_HEIGHT, FILM_WIDTH } from './sky.js'
import { drawThemeDecor } from './theme-decor.js'

const SECONDS_PER_LETTER = 0.075
const SHORTEST_CAPTION = 4
const FADE_DURATION = 0.6
const CALM_SLOWDOWN = 1.5
const STILL_PICTURE_TIME = 2
const SUBTITLE = { lineLength: 58, lineHeight: 40, font: '600 30px Outfit, sans-serif' }
const LARGE_SUBTITLE = { lineLength: 44, lineHeight: 56, font: '600 42px Outfit, sans-serif' }

/** Every actor that films.json may name. */
export const ACTORS = {
  ...NATIVITY_PEOPLE,
  ...NATIVITY_OBJECTS,
  elf: (context, time, look) => drawWithCostume(context, time, look, () => characters.drawElf(context, time, look)),
  santa: characters.drawSanta,
  snowman: characters.drawSnowman,
  reindeer: characters.drawReindeer,
  penguin: characters.drawPenguin,
  fox: characters.drawFox,
  owl: characters.drawOwl,
  bear: characters.drawBear,
  tree: objects.drawTree,
  darkTree: objects.drawDarkTree,
  gift: objects.drawGift,
  sleigh: objects.drawSleigh,
  star: objects.drawStar,
  train: objects.drawTrain,
  lantern: objects.drawLantern,
  letter: objects.drawLetter,
  gingerbread: objects.drawGingerbread,
}

/** Movements: each returns the offset and the rotation at a given time. */
export const MOTIONS = {
  still: () => ({ x: 0, y: 0, angle: 0 }),
  bob: (time) => ({ x: 0, y: Math.sin(time * 2) * 7, angle: 0 }),
  hop: (time) => ({ x: 0, y: -Math.abs(Math.sin(time * 3)) * 34, angle: 0 }),
  sway: (time) => ({ x: 0, y: 0, angle: Math.sin(time * 1.6) * 0.09 }),
  float: (time) => ({ x: Math.sin(time * 0.8) * 46, y: Math.sin(time * 1.7) * 22, angle: Math.sin(time) * 0.05 }),
  cross: (time, progress) => ({ x: (progress - 0.5) * 1000, y: Math.sin(time * 1.5) * 24, angle: -0.04 }),
}

/**
 * Computes how long a subtitle stays on screen, so that a young reader can follow.
 * @param {string} caption Subtitle.
 * @returns {number} Duration in seconds.
 */
function getCaptionDuration(caption) {
  return Math.max(SHORTEST_CAPTION, caption.length * SECONDS_PER_LETTER)
}

/**
 * Lists the subtitles of a film with the time at which each one appears.
 * @param {{shots: {captions: string[]}[]}} film The film.
 * @param {boolean} [isCalm] Leaves more time to read.
 * @returns {{caption: string, shot: object, start: number, end: number}[]} Timeline.
 */
export function buildTimeline(film, isCalm = false) {
  const slowdown = isCalm ? CALM_SLOWDOWN : 1
  let start = 0
  return film.shots.flatMap((shot) =>
    shot.captions.map((caption) => {
      const step = { caption, shot, start, end: start + getCaptionDuration(caption) * slowdown }
      start = step.end
      return step
    }),
  )
}

/**
 * Cuts a subtitle into lines short enough for the screen.
 * @param {string} caption Subtitle.
 * @param {number} [lineLength] Largest number of characters in a line.
 * @returns {string[]} Lines.
 */
export function wrapCaption(caption, lineLength = SUBTITLE.lineLength) {
  const lines = ['']
  for (const word of caption.split(' ')) {
    const line = lines.at(-1)
    if (line && line.length + word.length >= lineLength) lines.push(word)
    else lines[lines.length - 1] = line ? `${line} ${word}` : word
  }
  return lines
}

/**
 * Writes the subtitle on a dark band.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} caption Subtitle.
 * @param {{lineLength: number, lineHeight: number, font: string}} style Size of the text.
 */
function drawSubtitle(context, caption, { lineLength, lineHeight, font }) {
  const lines = wrapCaption(caption, lineLength)
  const height = lines.length * lineHeight + 28
  const top = FILM_HEIGHT - height
  context.fillStyle = 'rgb(20 8 24 / 78%)'
  context.fillRect(0, top, FILM_WIDTH, height)
  context.fillStyle = '#ffffff'
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  lines.forEach((line, rank) => context.fillText(line, FILM_WIDTH / 2, top + 14 + lineHeight * (rank + 0.5)))
}

/**
 * Draws the backdrop and the actors of a shot.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {object} shot Backdrop and actors.
 * @param {number} time Seconds since the beginning of the film.
 * @param {number} progress Progress of the shot, from 0 to 1.
 * @param {{color: string, interest: string, theme: string}} look Tastes of the child.
 */
export function drawShot(context, shot, time, progress, look) {
  BACKDROPS[shot.backdrop](context, time, look)
  drawThemeDecor(context, shot.backdrop, time, look)
  for (const actor of shot.actors) {
    const motion = MOTIONS[actor.motion](time + actor.x / 300, progress)
    context.save()
    context.translate(actor.x + motion.x, actor.y + motion.y)
    context.rotate(motion.angle)
    context.scale(actor.isFlipped ? -actor.scale : actor.scale, actor.scale)
    ACTORS[actor.name](context, time, look)
    context.restore()
  }
}

/**
 * Draws the frame of a film at a given time.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {object[]} timeline Result of buildTimeline.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string, interest: string, comfort: object}} look Tastes and comfort settings of the child.
 */
export function drawFrame(context, timeline, time, look) {
  const step = timeline.find(({ end }) => time < end) ?? timeline.at(-1)
  const shotSteps = timeline.filter(({ shot }) => shot === step.shot)
  const shotStart = shotSteps[0].start
  const shotEnd = shotSteps.at(-1).end
  const progress = Math.min(1, (time - shotStart) / (shotEnd - shotStart))
  if (look.comfort.calm) drawShot(context, step.shot, STILL_PICTURE_TIME, 0.5, look)
  else drawShot(context, step.shot, time, progress, look)
  drawSubtitle(context, step.caption, look.comfort.largeText ? LARGE_SUBTITLE : SUBTITLE)
  const fade = Math.min((time - shotStart) / FADE_DURATION, (shotEnd - time) / FADE_DURATION, 1)
  context.fillStyle = `rgb(20 8 24 / ${100 - Math.max(0, fade) * 100}%)`
  context.fillRect(0, 0, FILM_WIDTH, FILM_HEIGHT)
}
