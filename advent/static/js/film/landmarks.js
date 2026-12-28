/* Landmark of each theme: a large element in the background, standing on the origin. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, strokeArc, strokeLine } from './shapes.js'

/**
 * Fills a triangle standing on its base.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Fill colour.
 * @param {number[]} shape Horizontal centre, bottom, half width and height.
 */
function fillPeak(context, color, [x, bottom, halfWidth, height]) {
  const points = [
    [x - halfWidth, bottom],
    [x + halfWidth, bottom],
    [x, bottom - height],
  ]
  fillPolygon(context, color, points)
}

/**
 * Ship caught in the ice.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
function drawShip(context, time, look) {
  const hull = [
    [-150, -84],
    [150, -96],
    [112, 0],
    [-104, 0],
  ]
  for (const x of [-60, 50]) fillBox(context, PALETTE.darkWood, [x - 5, -290, 10, 210])
  fillBox(context, PALETTE.snow, [-112, -250, 104, 66], 12)
  fillBox(context, PALETTE.snow, [-124, -174, 128, 72], 12)
  fillBox(context, look.color, [2, -240, 96, 60], 12)
  fillBox(context, PALETTE.snow, [-6, -172, 112, 66], 12)
  const wave = Math.sin(time * 4) * 6
  const flag = [
    [55, -290],
    [100, -280 + wave],
    [55, -262],
  ]
  fillPolygon(context, PALETTE.raspberry, flag)
  fillPolygon(context, PALETTE.wood, hull)
  fillBox(context, PALETTE.gold, [-142, -88, 286, 9], 4)
  for (const x of [-80, -24, 32, 86]) fillEllipse(context, PALETTE.brightGold, x, -48, 11)
  for (const x of [-120, -40, 60, 130]) fillPeak(context, PALETTE.ice, [x, 14, 46, 44])
}

/**
 * Mushroom houses of the small creatures.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawMushroomHouses(context, time) {
  for (const [x, size, cap] of [
    [-96, 0.8, '#e79bc0'],
    [10, 1.2, '#8d7bdc'],
    [118, 0.7, '#5aa58c'],
  ]) {
    context.save()
    context.translate(x, 0)
    context.scale(size, size)
    fillBox(context, PALETTE.gold, [-32, -104, 64, 104], 16)
    context.fillStyle = cap
    context.beginPath()
    context.ellipse(0, -96, 78, 70, 0, Math.PI, 0)
    context.fill()
    for (const [spotX, spotY] of [
      [-38, -120],
      [2, -142],
      [40, -116],
    ])
      fillEllipse(context, PALETTE.white, spotX, spotY, 10)
    fillBox(context, PALETTE.darkWood, [-13, -46, 26, 46], [13, 13, 0, 0])
    context.globalAlpha = 0.75 + Math.sin(time * 2 + x) * 0.25
    fillEllipse(context, PALETTE.brightGold, 0, -72, 9)
    context.globalAlpha = 1
    context.restore()
  }
}

/**
 * Ice castle with banners in the child's colour.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
function drawCastle(context, time, look) {
  for (const [x, width, height] of [
    [-110, 54, 130],
    [110, 54, 130],
    [0, 74, 210],
  ]) {
    fillBox(context, PALETTE.ice, [x - width / 2, -height, width, height])
    fillBox(context, '#9fc9e6', [x, -height, width / 2, height])
    for (const offset of [-1, 0, 1])
      fillBox(context, PALETTE.ice, [x + offset * (width / 2.6) - 8, -height - 16, 16, 18])
    fillBox(context, PALETTE.brightGold, [x - 8, -height + 26, 16, 26], [8, 8, 0, 0])
    const pole = [
      [x, -height - 16],
      [x, -height - 66],
    ]
    strokeLine(context, PALETTE.snowShade, 4, pole)
    const banner = [
      [x, -height - 66],
      [x + 34, -height - 56 + Math.sin(time * 4 + x) * 4],
      [x, -height - 44],
    ]
    fillPolygon(context, look.color, banner)
  }
  fillBox(context, '#cfe6f5', [-104, -84, 208, 84])
  fillBox(context, PALETTE.polarTop, [-24, -58, 48, 58], [24, 24, 0, 0])
}

/**
 * Doghouse with a paw print and a bone.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
function drawDoghouse(context, time, look) {
  fillBox(context, PALETTE.lightWood, [-86, -124, 172, 124], 4)
  fillPeak(context, look.color, [0, -112, 116, 104])
  fillPeak(context, PALETTE.snow, [0, -164, 62, 58])
  fillBox(context, PALETTE.darkWood, [-36, -84, 72, 84], [36, 36, 0, 0])
  fillEllipse(context, PALETTE.gold, 0, -132, 12, 10)
  for (const [x, y] of [
    [-15, -144],
    [-5, -151],
    [5, -151],
    [15, -144],
  ])
    fillEllipse(context, PALETTE.gold, x, y, 5)
  fillBox(context, PALETTE.white, [118, -16, 52, 12], 6)
  for (const x of [118, 170]) for (const y of [-16, -5]) fillEllipse(context, PALETTE.white, x, y, 8)
}

/**
 * Skyline of the city protected by the winter heroes.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawCity(context, time) {
  const buildings = [
    [-190, 66, 150, '#2a1c66'],
    [-116, 74, 220, '#3b2a86'],
    [-34, 60, 170, '#2a1c66'],
    [34, 80, 262, '#4a37a0'],
    [122, 66, 190, '#33247a'],
  ]
  for (const [left, width, height, color] of buildings) {
    fillBox(context, color, [left, -height, width, height + 10], [6, 6, 0, 0])
    fillBox(context, PALETTE.snow, [left - 3, -height - 6, width + 6, 12], 6)
    for (let y = -height + 22; y < -24; y += 32) {
      for (let x = left + 12; x < left + width - 14; x += 22) {
        context.globalAlpha = Math.sin(x * 7 + y * 3 + time * 0.6) > -0.2 ? 0.95 : 0.2
        fillBox(context, PALETTE.brightGold, [x, y, 11, 15], 2)
      }
    }
    context.globalAlpha = 1
  }
}

/**
 * Old oak with a face, lit by fireflies.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawOak(context, time) {
  fillPeak(context, PALETTE.darkWood, [0, 6, 74, 300])
  fillBox(context, PALETTE.darkWood, [-34, -160, 68, 164], 18)
  for (const [x, y, radius] of [
    [-86, -196, 62],
    [84, -200, 64],
    [-36, -250, 70],
    [42, -256, 68],
    [0, -196, 66],
  ])
    fillEllipse(context, x % 4 ? PALETTE.pine : PALETTE.lightPine, x, y, radius)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.brightGold, side * 14, -100, 7)
  strokeArc(context, PALETTE.gold, 4, [0, -80, 14, 0.3, Math.PI - 0.3])
  for (let rank = 0; rank < 10; rank++) {
    context.globalAlpha = 0.6 + Math.sin(time * 3 + rank * 2) * 0.4
    const x = Math.sin(rank * 2.4 + time * 0.4) * 170
    fillEllipse(context, PALETTE.brightGold, x, -40 - ((rank * 53) % 230), 5)
  }
  context.globalAlpha = 1
}

export const LANDMARKS = {
  pirates: drawShip,
  creatures: drawMushroomHouses,
  kingdom: drawCastle,
  puppies: drawDoghouse,
  heroes: drawCity,
  enchantedForest: drawOak,
}
