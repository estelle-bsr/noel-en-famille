/* Objects of the films. Each one stands on the origin. */

import { drawReindeer } from './characters.js'
import { drawEmblem } from './emblems.js'
import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, fillStar, strokeArc, strokeLine } from './shapes.js'

/**
 * Tells how bright a twinkling light is.
 * @param {number} time Seconds since the beginning.
 * @param {number} rank Rank of the light, so that lights do not blink together.
 * @returns {number} Opacity from 0.35 to 1.
 */
export function twinkle(time, rank) {
  return 0.675 + 0.325 * Math.sin(time * 3 + rank * 1.7)
}

/**
 * Christmas tree whose star has lost its light, as at the beginning of the story.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawDarkTree(context, time, look) {
  drawTree(context, time, look)
  fillStar(context, PALETTE.grey, 0, -286, 27)
}

/**
 * Christmas tree with twinkling lights.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawTree(context, time, look) {
  fillBox(context, PALETTE.darkWood, [-16, -36, 32, 36])
  for (const [y, width, color] of [
    [-30, 116, PALETTE.pine],
    [-98, 92, PALETTE.lightPine],
    [-166, 66, PALETTE.pine],
  ])
    fillPolygon(context, color, [
      [-width, y],
      [width, y],
      [0, y - 118],
    ])
  const colors = [PALETTE.brightGold, look.color, PALETTE.snow]
  const lights = [
    [-74, -46],
    [-30, -58],
    [18, -44],
    [66, -52],
    [-50, -114],
    [0, -128],
    [46, -112],
    [-24, -184],
    [26, -192],
  ]
  lights.forEach(([x, y], rank) => {
    context.globalAlpha = twinkle(time, rank)
    fillEllipse(context, colors[rank % colors.length], x, y, 8)
  })
  context.globalAlpha = 1
  fillStar(context, PALETTE.brightGold, 0, -286, 26)
}

/**
 * Gift wrapped in the child's colour, with the emblem of a favourite thing.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string, interest: string}} look Tastes of the child.
 */
export function drawGift(context, time, look) {
  fillBox(context, look.color, [-62, -92, 124, 92], 6)
  fillBox(context, PALETTE.gold, [-70, -112, 140, 28], 6)
  for (const side of [-1, 1]) {
    context.save()
    context.translate(side * 24, -126)
    context.rotate(side * (0.5 + Math.sin(time * 2) * 0.05))
    fillEllipse(context, PALETTE.brightGold, 0, 0, 27, 14)
    context.restore()
  }
  fillEllipse(context, PALETTE.gold, 0, -120, 11)
  fillEllipse(context, PALETTE.gold, 0, -44, 34)
  drawEmblem(context, look.interest, 0, -44, 1.15)
}

/**
 * Sleigh pulled by a reindeer.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawSleigh(context, time, look) {
  strokeLine(context, PALETTE.brightGold, 4, [
    [-30, -76],
    [150, -96],
  ])
  strokeLine(context, PALETTE.brightGold, 9, [
    [-190, -6],
    [-20, -6],
    [6, -26],
  ])
  for (const x of [-150, -60])
    strokeLine(context, PALETTE.brightGold, 7, [
      [x, -8],
      [x, -40],
    ])
  fillEllipse(context, PALETTE.wood, -140, -126, 44, 48)
  fillEllipse(context, PALETTE.raspberry, -70, -118, 34, 40)
  fillEllipse(context, PALETTE.snow, -70, -150, 27, 26)
  fillEllipse(context, PALETTE.skin, -68, -164, 20, 14)
  fillEllipse(context, PALETTE.ink, -60, -166, 3)
  fillPolygon(context, PALETTE.raspberry, [
    [-94, -174],
    [-46, -174],
    [-92, -210],
  ])
  fillEllipse(context, PALETTE.snow, -94, -208, 8)
  fillPolygon(context, look.color, [
    [-200, -130],
    [-170, -98],
    [-30, -98],
    [-4, -80],
    [-26, -34],
    [-178, -34],
  ])
  context.save()
  context.translate(170, 0)
  drawReindeer(context, time)
  context.restore()
}

/**
 * Golden star with a halo.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawStar(context, time) {
  context.globalAlpha = 0.18 * twinkle(time, 0)
  fillEllipse(context, PALETTE.brightGold, 0, 0, 104)
  context.globalAlpha = 0.3
  fillEllipse(context, PALETTE.brightGold, 0, 0, 70)
  context.globalAlpha = 1
  fillStar(context, PALETTE.brightGold, 0, 0, 52)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.ink, side * 11, -4, 4)
  strokeArc(context, PALETTE.ink, 3, [0, 4, 9, 0.2, Math.PI - 0.2])
}

/**
 * Small train carrying gifts.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string, interest: string}} look Tastes of the child.
 */
export function drawTrain(context, time, look) {
  for (let puff = 0; puff < 3; puff++) {
    const age = (time * 0.7 + puff / 3) % 1
    context.globalAlpha = 0.6 * (1 - age)
    fillEllipse(context, PALETTE.snow, 92 - age * 70, -140 - age * 70, 12 + age * 20)
  }
  context.globalAlpha = 1
  fillBox(context, PALETTE.lightWood, [-190, -66, 150, 48], 6)
  fillBox(context, PALETTE.raspberry, [-172, -112, 52, 48], 4)
  fillBox(context, PALETTE.lightPine, [-108, -100, 48, 36], 4)
  drawEmblem(context, look.interest, -114, -42, 0.9)
  strokeLine(context, PALETTE.ink, 7, [
    [-42, -34],
    [-10, -34],
  ])
  fillBox(context, look.color, [-14, -124, 58, 104], 6)
  fillBox(context, PALETTE.gold, [-2, -110, 34, 32], 4)
  fillBox(context, look.color, [40, -78, 84, 58], 14)
  fillBox(context, PALETTE.ink, [80, -114, 24, 40], 4)
  fillBox(context, PALETTE.darkPlum, [-24, -136, 78, 14], 6)
  for (const x of [-162, -72, 6, 58, 104]) {
    fillEllipse(context, PALETTE.ink, x, -14, 18)
    const angle = time * 4
    strokeLine(context, PALETTE.gold, 4, [
      [x - Math.cos(angle) * 11, -14 - Math.sin(angle) * 11],
      [x + Math.cos(angle) * 11, -14 + Math.sin(angle) * 11],
    ])
  }
}

/**
 * Lantern with a dancing flame.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawLantern(context, time) {
  context.globalAlpha = 0.2
  fillEllipse(context, PALETTE.brightGold, 0, -62, 110)
  context.globalAlpha = 1
  strokeArc(context, PALETTE.ink, 6, [0, -124, 20, Math.PI, 0])
  fillBox(context, PALETTE.ink, [-42, -122, 84, 14], 5)
  fillBox(context, PALETTE.gold, [-34, -108, 68, 90], 4)
  fillEllipse(context, PALETTE.flame, Math.sin(time * 9) * 2, -56, 13, 25 + Math.sin(time * 7) * 3)
  fillEllipse(context, PALETTE.white, 0, -46, 6, 11)
  fillBox(context, PALETTE.ink, [-42, -18, 84, 18], 5)
}

/**
 * Letter closed by a seal with the emblem of the child.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{interest: string}} look Tastes of the child.
 */
export function drawLetter(context, time, look) {
  context.rotate(Math.sin(time * 1.5) * 0.05)
  fillBox(context, PALETTE.snow, [-92, -124, 184, 122], 8)
  strokeLine(context, PALETTE.snowShade, 5, [
    [-86, -118],
    [0, -56],
    [86, -118],
  ])
  fillEllipse(context, PALETTE.gold, 0, -52, 30)
  drawEmblem(context, look.interest, 0, -52, 0.95)
}

/**
 * Gingerbread character.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawGingerbread(context, time) {
  const wave = Math.sin(time * 5) * 12
  for (const side of [-1, 1]) {
    strokeLine(context, PALETTE.lightWood, 30, [
      [side * 14, -56],
      [side * 28, -16],
    ])
    strokeLine(context, PALETTE.lightWood, 28, [
      [side * 20, -88],
      [side * 58, -100 - side * wave],
    ])
    strokeLine(context, PALETTE.white, 4, [
      [side * 16, -20],
      [side * 40, -20],
    ])
  }
  fillEllipse(context, PALETTE.lightWood, 0, -76, 32, 38)
  fillEllipse(context, PALETTE.lightWood, 0, -138, 40, 37)
  for (const y of [-92, -72]) fillEllipse(context, PALETTE.raspberry, 0, y, 6)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.white, side * 14, -146, 6)
  strokeArc(context, PALETTE.white, 4, [0, -138, 17, 0.4, Math.PI - 0.4])
}
