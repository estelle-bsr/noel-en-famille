/* Decoration added by a theme between the backdrop and the actors. */

import { COMPANIONS } from './companions.js'
import { LANDMARKS } from './landmarks.js'
import { PALETTE } from './palette.js'
import { fillBox } from './shapes.js'

const INDOOR_BACKDROPS = new Set(['workshop', 'livingRoom'])
const EMPTY_BACKDROP = 'clouds'
const LANDMARK_PLACE = { x: 900, y: 556, scale: 0.95 }
const PICTURE_PLACE = { x: 560, y: 326, scale: 0.42 }
const COMPANION_PLACE = { x: 150, y: 628, scale: 0.85 }

/**
 * Runs a drawing at a given place.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {{x: number, y: number, scale: number}} place Position and size.
 * @param {() => void} draw Drawing to run.
 */
function drawAt(context, { x, y, scale }, draw) {
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)
  draw()
  context.restore()
}

/**
 * Draws the landmark, as a picture on the wall when the scene is indoors, and the companion.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} backdrop Name of the backdrop.
 * @param {number} time Seconds since the beginning.
 * @param {{theme: string}} look Tastes of the child.
 */
export function drawThemeDecor(context, backdrop, time, look) {
  const drawLandmark = LANDMARKS[look.theme]
  if (!drawLandmark || backdrop === EMPTY_BACKDROP) return
  if (INDOOR_BACKDROPS.has(backdrop)) {
    fillBox(context, PALETTE.lightWood, [456, 176, 208, 170], 8)
    fillBox(context, PALETTE.polarBottom, [468, 188, 184, 146], 4)
    drawAt(context, PICTURE_PLACE, () => drawLandmark(context, time, look))
  } else drawAt(context, LANDMARK_PLACE, () => drawLandmark(context, time, look))
  drawAt(context, COMPANION_PLACE, () => COMPANIONS[look.theme](context, time, look))
}
