/* Animals and objects of the Nativity story. Each one stands on the origin. */

import { drawPuppy } from './companions.js'
import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, strokeArc, strokeLine } from './shapes.js'

const STRAW = '#e6c46a'
const DARK_STRAW = '#c9a24a'
const ROOF = [
  [-250, -250],
  [0, -350],
  [250, -250],
  [230, -222],
  [0, -312],
  [-230, -222],
]

/**
 * Draws four legs.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Colour of the legs.
 * @param {number} height Height of the legs.
 * @param {number} halfLength Distance of the outer legs from the middle.
 */
function drawLegs(context, color, height, halfLength) {
  for (const share of [-1, -0.6, 0.6, 1]) fillBox(context, color, [share * halfLength - 6, -height, 12, height], 5)
}

/**
 * Creates the drawing of a donkey or an ox, lying close to the manger.
 * @param {string} color Colour of the coat.
 * @param {string} muzzle Colour of the muzzle.
 * @param {(context: CanvasRenderingContext2D) => void} drawHeadgear Ears or horns.
 * @returns {(context: CanvasRenderingContext2D, time: number) => void} Drawing.
 */
function createStableAnimal(color, muzzle, drawHeadgear) {
  return (context, time) => {
    const nod = Math.sin(time * 1.5) * 4
    drawLegs(context, color, 56, 54)
    fillEllipse(context, color, 0, -84, 76, 42)
    strokeLine(context, color, 34, [
      [54, -96],
      [84, -138 + nod],
    ])
    context.save()
    context.translate(92, -150 + nod)
    drawHeadgear(context)
    fillEllipse(context, color, 0, 0, 32, 28)
    fillEllipse(context, muzzle, 18, 12, 21, 16)
    fillEllipse(context, PALETTE.ink, 4, -8, 4)
    fillEllipse(context, PALETTE.ink, 27, 9, 3)
    context.restore()
  }
}

/**
 * Sheep.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawSheep(context, time) {
  drawLegs(context, PALETTE.ink, 28, 30)
  for (let rank = 0; rank < 10; rank++) {
    const angle = (rank * Math.PI) / 5
    fillEllipse(context, PALETTE.snow, Math.cos(angle) * 36, -48 + Math.sin(angle) * 20, 17)
  }
  fillEllipse(context, PALETTE.snow, 0, -48, 40, 26)
  const nod = Math.sin(time * 2) * 3
  fillEllipse(context, PALETTE.ink, 50, -60 + nod, 17, 20)
  fillEllipse(context, PALETTE.snow, 46, -78 + nod, 15, 10)
  for (const x of [46, 57]) fillEllipse(context, PALETTE.white, x, -62 + nod, 3)
}

/**
 * Camel of the wise men.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawCamel(context) {
  drawLegs(context, PALETTE.lightWood, 92, 52)
  fillEllipse(context, PALETTE.lightWood, 0, -112, 78, 38)
  fillEllipse(context, PALETTE.lightWood, -8, -146, 32, 34)
  fillBox(context, PALETTE.raspberry, [-40, -150, 62, 40], 8)
  strokeLine(context, PALETTE.lightWood, 24, [
    [62, -112],
    [94, -128],
    [104, -186],
  ])
  fillEllipse(context, PALETTE.lightWood, 116, -196, 28, 17)
  fillEllipse(context, PALETTE.ink, 114, -200, 3)
}

/**
 * Open wooden stable.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawStable(context) {
  fillBox(context, '#3a2620', [-206, -246, 412, 246])
  for (const x of [-140, -70, 0, 70, 140]) fillBox(context, '#46302a', [x - 2, -246, 4, 246])
  for (const x of [-222, 200]) fillBox(context, PALETTE.wood, [x, -250, 24, 250])
  fillPolygon(context, '#3a2620', ROOF.slice(0, 3))
  fillPolygon(context, DARK_STRAW, ROOF)
}

/**
 * Bed of straw.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawStraw(context) {
  fillEllipse(context, DARK_STRAW, 0, -4, 170, 17)
  for (let rank = -7; rank <= 7; rank++) {
    const start = [rank * 21, -4]
    strokeLine(context, STRAW, 4, [start, [rank * 21 + (rank % 3) * 12, -24]])
  }
}

/**
 * Empty manger filled with straw.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawManger(context) {
  for (const side of [-1, 1]) {
    strokeLine(context, PALETTE.darkWood, 10, [
      [side * 40, 0],
      [side * -26, -52],
    ])
  }
  fillEllipse(context, STRAW, 0, -58, 60, 18)
  const trough = [
    [-62, -58],
    [62, -58],
    [44, -22],
    [-44, -22],
  ]
  fillPolygon(context, PALETTE.wood, trough)
}

/**
 * Child Jesus, asleep above the manger.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawJesus(context, time) {
  context.globalAlpha = 0.24 + Math.sin(time * 2) * 0.05
  fillEllipse(context, PALETTE.brightGold, 0, -74, 100, 74)
  context.globalAlpha = 1
  fillEllipse(context, PALETTE.gold, -28, -80, 25)
  fillEllipse(context, PALETTE.white, 14, -70, 40, 17)
  fillEllipse(context, '#d9a577', -28, -78, 17)
  for (const x of [-34, -22]) strokeArc(context, PALETTE.ink, 2, [x, -80, 4, 0.2, Math.PI - 0.2])
  strokeArc(context, PALETTE.ink, 2, [-28, -73, 4, 0.3, Math.PI - 0.3])
}

/**
 * Palm tree.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawPalm(context, time) {
  strokeLine(context, PALETTE.wood, 20, [
    [0, 0],
    [8, -110],
    [0, -220],
  ])
  for (const angle of [-2.9, -2.3, -1.6, -0.9, -0.3]) {
    context.save()
    context.translate(0, -220)
    context.rotate(angle + Math.sin(time + angle) * 0.03)
    fillEllipse(context, PALETTE.lightPine, 50, 0, 56, 13)
    context.restore()
  }
}

/**
 * Olive tree.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawOliveTree(context) {
  fillBox(context, PALETTE.darkWood, [-11, -70, 22, 70], 6)
  for (const [x, y, radius] of [
    [-34, -84, 34],
    [34, -86, 36],
    [0, -112, 42],
  ])
    fillEllipse(context, '#7f9a6a', x, y, radius)
}

/**
 * Unrolled scroll.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawScroll(context) {
  fillBox(context, '#efe0b8', [-36, -112, 72, 104])
  for (const y of [-92, -76, -60, -44]) fillBox(context, PALETTE.wood, [-24, y, y === -44 ? 28 : 48, 5], 2)
  for (const y of [-120, -16]) fillBox(context, PALETTE.lightWood, [-46, y, 92, 16], 8)
}

/**
 * Fire of the shepherds.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawCampfire(context, time) {
  context.globalAlpha = 0.18
  fillEllipse(context, PALETTE.flame, 0, -30, 80)
  context.globalAlpha = 1
  for (const side of [-1, 1]) {
    strokeLine(context, PALETTE.darkWood, 11, [
      [side * 32, -4],
      [side * -26, -14],
    ])
  }
  fillEllipse(context, PALETTE.flame, 0, -34, 19, 32 + Math.sin(time * 8) * 4)
  fillEllipse(context, PALETTE.brightGold, 0, -26, 10, 18)
}

export const NATIVITY_OBJECTS = {
  donkey: createStableAnimal(PALETTE.grey, PALETTE.snowShade, (context) => {
    for (const x of [-16, 6]) fillEllipse(context, PALETTE.grey, x, -40, 9, 28)
  }),
  ox: createStableAnimal(PALETTE.wood, PALETTE.skin, (context) => {
    strokeArc(context, PALETTE.gold, 9, [-2, -42, 26, 0.3, Math.PI - 0.3])
  }),
  sheep: drawSheep,
  camel: drawCamel,
  dog: drawPuppy,
  stable: drawStable,
  straw: drawStraw,
  manger: drawManger,
  jesus: drawJesus,
  palm: drawPalm,
  oliveTree: drawOliveTree,
  campfire: drawCampfire,
  scroll: drawScroll,
}
