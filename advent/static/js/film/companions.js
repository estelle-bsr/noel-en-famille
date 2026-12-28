/* Companion of each theme: a small original character who follows the story from the side. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, strokeArc, strokeLine } from './shapes.js'

/**
 * Draws two round eyes with a light in them.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {number[]} place Horizontal centre, height, distance from the middle and radius.
 */
function drawBrightEyes(context, time, [x, y, gap, radius]) {
  const height = time % 3.1 < 0.14 ? 1 : radius
  for (const side of [-1, 1]) {
    fillEllipse(context, PALETTE.ink, x + side * gap, y, radius, height)
    if (height > 1) fillEllipse(context, PALETTE.white, x + side * gap + 2, y - 2, radius / 3)
  }
}

/**
 * Parrot with a red scarf.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawParrot(context, time) {
  const tail = [
    [-14, -30],
    [-52, 6],
    [10, -14],
  ]
  fillPolygon(context, '#2b6fb0', tail)
  fillEllipse(context, '#2f9e6d', 0, -62, 36, 52)
  fillEllipse(context, PALETTE.brightGold, 10, -50, 22, 34)
  fillEllipse(context, '#2b6fb0', -24, -58 + Math.sin(time * 6) * 4, 15, 34)
  fillEllipse(context, '#2f9e6d', 6, -118, 30)
  fillEllipse(context, PALETTE.white, 14, -120, 14)
  fillEllipse(context, PALETTE.ink, 17, -120, 5)
  const beak = [
    [30, -130],
    [54, -112],
    [30, -100],
  ]
  fillPolygon(context, PALETTE.flame, beak)
  fillBox(context, PALETTE.raspberry, [-26, -148, 58, 14], 7)
}

/**
 * Round woolly creature with leaves on its head.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawCreature(context, time) {
  const breath = Math.sin(time * 2) * 3
  for (const side of [-1, 1]) {
    fillEllipse(context, '#6b5bb8', side * 24, -6, 17, 9)
    context.save()
    context.translate(side * 12, -108)
    context.rotate(side * 0.6)
    fillEllipse(context, PALETTE.lightPine, 0, -20, 9, 24)
    context.restore()
  }
  for (let rank = 0; rank < 14; rank++) {
    const angle = (rank * Math.PI) / 7
    fillEllipse(context, '#8d7bdc', Math.cos(angle) * 44, -58 + Math.sin(angle) * (44 + breath), 15)
  }
  fillEllipse(context, '#8d7bdc', 0, -58, 48, 48 + breath)
  fillEllipse(context, '#d9d0fa', 0, -44, 30, 30)
  drawBrightEyes(context, time, [0, -72, 17, 8])
  strokeArc(context, PALETTE.ink, 3, [0, -58, 8, 0.3, Math.PI - 0.3])
}

/**
 * Small friendly dragon.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawDragon(context, time) {
  const flap = Math.sin(time * 5) * 10
  for (const side of [-1, 1]) {
    const wing = [
      [side * 20, -84],
      [side * 78, -122 - flap],
      [side * 66, -66],
    ]
    fillPolygon(context, '#f0b6d2', wing)
    fillEllipse(context, '#4f9f95', side * 24, -8, 18, 11)
    const horn = [
      [side * 10, -150],
      [side * 26, -176],
      [side * 28, -146],
    ]
    fillPolygon(context, PALETTE.gold, horn)
  }
  fillEllipse(context, '#62b8ad', 0, -54, 36, 48)
  fillEllipse(context, PALETTE.gold, 0, -46, 21, 34)
  fillEllipse(context, '#62b8ad', 0, -124, 38, 32)
  fillEllipse(context, '#8fd3ca', 0, -110, 26, 16)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.ink, side * 8, -112, 2.5)
  drawBrightEyes(context, time, [0, -130, 18, 7])
}

/**
 * Puppy with floppy ears and a scarf in the child's colour.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawPuppy(context, time, look) {
  const tail = [
    [30, -30],
    [62, -62 + Math.sin(time * 9) * 12],
  ]
  strokeLine(context, PALETTE.lightWood, 13, tail)
  fillEllipse(context, PALETTE.lightWood, 0, -42, 38, 44)
  fillEllipse(context, PALETTE.snow, 0, -34, 22, 32)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.lightWood, side * 20, -6, 16, 9)
  fillEllipse(context, PALETTE.lightWood, 0, -106, 42, 37)
  fillEllipse(context, PALETTE.snow, 0, -92, 24, 20)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.wood, side * 40, -98, 13, 29)
  drawBrightEyes(context, time, [0, -112, 17, 6])
  fillEllipse(context, PALETTE.ink, 0, -98, 9, 6)
  strokeArc(context, PALETTE.ink, 3, [0, -92, 9, 0.3, Math.PI - 0.3])
  fillBox(context, look.color, [-34, -76, 68, 14], 7)
}

/**
 * Hedgehog with a mask and a cape.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawMaskedHedgehog(context, time) {
  const swing = Math.sin(time * 4) * 8
  const cape = [
    [-6, -76],
    [-84 + swing, -20],
    [-20, -8],
  ]
  fillPolygon(context, PALETTE.brightGold, cape)
  drawHedgehog(context, time)
  fillBox(context, '#16a59a', [4, -64, 54, 18], 9)
  drawBrightEyes(context, time, [32, -55, 12, 5])
}

/**
 * Hedgehog.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawHedgehog(context, time) {
  for (let rank = 0; rank <= 8; rank++) {
    const angle = Math.PI + (rank * Math.PI) / 8
    const tip = [-8 + Math.cos(angle) * 60, -40 + Math.sin(angle) * 54]
    strokeLine(context, PALETTE.lightWood, 9, [[-8, -36], tip])
  }
  fillEllipse(context, PALETTE.lightWood, -8, -40, 48, 40)
  fillEllipse(context, PALETTE.skin, 24, -38, 36, 28)
  fillEllipse(context, PALETTE.ink, 60, -38, 7)
  for (const x of [-20, 14]) fillEllipse(context, PALETTE.skin, x, -4, 14, 7)
  drawBrightEyes(context, time, [32, -50, 12, 5])
}

export const COMPANIONS = {
  pirates: drawParrot,
  creatures: drawCreature,
  kingdom: drawDragon,
  puppies: drawPuppy,
  heroes: drawMaskedHedgehog,
  enchantedForest: drawHedgehog,
}
