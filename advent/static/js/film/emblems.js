/* Small emblems of the child's favourite things, drawn on gifts and bags. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, fillStar, strokeArc, strokeLine } from './shapes.js'

/** One drawing per interest, about 40 units wide and centred on the origin. */
const EMBLEMS = {
  space(context) {
    fillPolygon(context, PALETTE.flame, [
      [-6, 14],
      [6, 14],
      [0, 26],
    ])
    fillPolygon(context, PALETTE.raspberry, [
      [-16, 16],
      [0, -4],
      [16, 16],
    ])
    fillEllipse(context, PALETTE.white, 0, -2, 9, 20)
    fillEllipse(context, PALETTE.polarBottom, 0, -6, 4)
  },
  dinosaurs(context) {
    strokeLine(context, PALETTE.lightPine, 9, [
      [-24, 12],
      [-8, 6],
    ])
    fillEllipse(context, PALETTE.lightPine, 0, 4, 14, 10)
    strokeLine(context, PALETTE.lightPine, 7, [
      [9, 0],
      [15, -16],
    ])
    fillEllipse(context, PALETTE.lightPine, 18, -17, 8, 5)
    fillEllipse(context, PALETTE.ink, 20, -18, 1.5)
    fillBox(context, PALETTE.lightPine, [-9, 8, 6, 14], 2)
    fillBox(context, PALETTE.lightPine, [4, 8, 6, 14], 2)
  },
  animals(context) {
    fillEllipse(context, PALETTE.wood, 0, 7, 11, 9)
    for (const [x, y] of [
      [-14, -4],
      [-5, -12],
      [5, -12],
      [14, -4],
    ])
      fillEllipse(context, PALETTE.wood, x, y, 5, 6)
  },
  football(context) {
    fillEllipse(context, PALETTE.white, 0, 0, 18)
    strokeArc(context, PALETTE.ink, 2, [0, 0, 18, 0, 7])
    fillStar(context, PALETTE.ink, 0, 0, 10)
  },
  music(context) {
    strokeLine(context, PALETTE.ink, 4, [
      [-10, 12],
      [-10, -14],
      [12, -18],
      [12, 8],
    ])
    fillEllipse(context, PALETTE.ink, -14, 12, 7, 5)
    fillEllipse(context, PALETTE.ink, 8, 8, 7, 5)
  },
  reading(context) {
    fillBox(context, PALETTE.polarBottom, [-22, -13, 44, 28], 3)
    fillBox(context, PALETTE.white, [-19, -15, 18, 26], 2)
    fillBox(context, PALETTE.white, [1, -15, 18, 26], 2)
    for (const y of [-8, -1, 6]) {
      fillBox(context, PALETTE.grey, [-16, y, 12, 2])
      fillBox(context, PALETTE.grey, [4, y, 12, 2])
    }
  },
  cooking(context) {
    fillEllipse(context, PALETTE.lightWood, 0, 0, 18)
    for (const [x, y] of [
      [-7, -6],
      [6, -8],
      [9, 5],
      [-4, 8],
      [0, 0],
    ])
      fillEllipse(context, PALETTE.darkWood, x, y, 3)
  },
  drawing(context) {
    context.rotate(Math.PI / 4)
    fillBox(context, PALETTE.brightGold, [-5, -20, 10, 30])
    fillBox(context, PALETTE.blush, [-5, -25, 10, 6], 2)
    fillPolygon(context, PALETTE.skin, [
      [-5, 10],
      [5, 10],
      [0, 22],
    ])
    fillEllipse(context, PALETTE.ink, 0, 20, 2)
  },
}

/**
 * Draws the emblem of an interest.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} interest Interest key.
 * @param {number} x Horizontal centre.
 * @param {number} y Vertical centre.
 * @param {number} scale Size, 1 being about 40 units wide.
 */
export function drawEmblem(context, interest, x, y, scale) {
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)
  EMBLEMS[interest](context)
  context.restore()
}
