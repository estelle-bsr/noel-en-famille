/* Characters of the films. Each one stands on the origin and looks at the viewer. */

import { drawEmblem } from './emblems.js'
import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, strokeArc, strokeLine } from './shapes.js'

const BLINK_PERIOD = 3.4
const BLINK_DURATION = 0.14

/**
 * Draws two eyes that blink from time to time.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {number} y Height of the eyes.
 * @param {number} gap Distance of each eye from the middle.
 * @param {number} radius Size of an eye.
 */
function drawEyes(context, time, y, gap, radius) {
  const isClosed = time % BLINK_PERIOD < BLINK_DURATION
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.ink, side * gap, y, radius, isClosed ? 1 : radius)
}

/**
 * Draws the pointed hat of an elf.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Colour of the hat.
 * @param {number} y Height of the edge of the hat.
 */
function drawPointedHat(context, color, y) {
  fillPolygon(context, color, [
    [-44, y],
    [44, y],
    [30, y - 70],
    [58, y - 92],
  ])
  fillEllipse(context, PALETTE.brightGold, 60, y - 92, 9)
  fillBox(context, PALETTE.snow, [-50, y - 9, 100, 18], 9)
}

/**
 * Elf dressed in the child's favourite colour.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string, interest: string}} look Tastes of the child.
 */
export function drawElf(context, time, look) {
  const wave = Math.sin(time * 5) * 14
  for (const side of [-1, 1]) {
    fillBox(context, PALETTE.darkPlum, [side * 18 - 9, -40, 18, 34], 6)
    fillEllipse(context, PALETTE.darkWood, side * 24, -6, 20, 9)
  }
  strokeLine(context, look.color, 17, [
    [-30, -98],
    [-62, -70],
  ])
  strokeLine(context, look.color, 17, [
    [30, -98],
    [66, -128 + wave],
  ])
  fillEllipse(context, PALETTE.skin, 70, -136 + wave, 10)
  fillEllipse(context, PALETTE.skin, -66, -66, 10)
  fillPolygon(context, look.color, [
    [-30, -118],
    [30, -118],
    [48, -34],
    [-48, -34],
  ])
  fillBox(context, PALETTE.brightGold, [-43, -66, 86, 11])
  for (const side of [-1, 1]) {
    fillPolygon(context, PALETTE.skin, [
      [side * 36, -164],
      [side * 72, -178],
      [side * 40, -140],
    ])
  }
  fillEllipse(context, PALETTE.skin, 0, -152, 46, 42)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.blush, side * 26, -138, 9, 6)
  drawEyes(context, time, -154, 16, 5)
  strokeArc(context, PALETTE.ink, 3, [0, -144, 13, 0.3, Math.PI - 0.3])
  drawPointedHat(context, look.color, -178)
}

/**
 * Coat, arms and boots of Father Christmas.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawSantaBody(context, time) {
  const wave = Math.sin(time * 3) * 16
  for (const side of [-1, 1]) fillBox(context, PALETTE.ink, [side * 44 - 30, -34, 60, 34], 12)
  strokeLine(context, PALETTE.raspberry, 44, [
    [-84, -160],
    [-128, -104],
  ])
  strokeLine(context, PALETTE.raspberry, 44, [
    [84, -160],
    [140, -214 + wave],
  ])
  fillEllipse(context, PALETTE.snow, 143, -220 + wave, 27, 20)
  fillEllipse(context, PALETTE.pine, 152, -244 + wave, 22)
  fillEllipse(context, PALETTE.snow, -132, -98, 26, 20)
  fillEllipse(context, PALETTE.pine, -140, -78, 22)
  fillEllipse(context, PALETTE.raspberry, 0, -122, 118, 108)
  fillBox(context, PALETTE.snow, [-13, -200, 26, 180])
  fillBox(context, PALETTE.ink, [-117, -106, 234, 26], 8)
  fillBox(context, PALETTE.brightGold, [-24, -111, 48, 36], 7)
}

/**
 * Face, beard and hat of Father Christmas. The mouth moves as if he were talking.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawSantaHead(context, time) {
  fillPolygon(context, PALETTE.raspberry, [
    [-72, -322],
    [72, -322],
    [46, -404],
    [108, -380],
    [40, -430],
    [-30, -408],
  ])
  fillEllipse(context, PALETTE.snow, 112, -374, 18)
  fillEllipse(context, PALETTE.snow, 0, -238, 84, 82)
  for (const [x, y] of [
    [-62, -210],
    [-36, -176],
    [0, -164],
    [36, -176],
    [62, -210],
  ])
    fillEllipse(context, PALETTE.snow, x, y, 32)
  fillEllipse(context, PALETTE.skin, 0, -276, 62, 46)
  for (const side of [-1, 1]) {
    fillEllipse(context, PALETTE.blush, side * 38, -260, 13, 9)
    strokeArc(context, PALETTE.white, 8, [side * 24, -290, 13, Math.PI * 1.15, Math.PI * 1.85])
  }
  drawEyes(context, time, -282, 24, 6)
  fillEllipse(context, PALETTE.raspberry, 0, -221, 14, 5 + Math.abs(Math.sin(time * 7)) * 8)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.white, side * 23, -240, 27, 13)
  fillEllipse(context, PALETTE.blush, 0, -262, 13, 11)
  fillBox(context, PALETTE.snow, [-82, -340, 164, 32], 16)
}

/**
 * Father Christmas, with the child's emblem on his bag.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string, interest: string}} look Tastes of the child.
 */
export function drawSanta(context, time, look) {
  fillEllipse(context, look.color, -150, -92, 78, 92)
  fillBox(context, PALETTE.gold, [-176, -192, 52, 14], 7)
  drawEmblem(context, look.interest, -176, -96, 1.7)
  drawSantaBody(context, time)
  drawSantaHead(context, time)
}

/**
 * Snowman with a scarf in the child's favourite colour.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawSnowman(context, time, look) {
  for (const side of [-1, 1]) {
    strokeLine(context, PALETTE.darkWood, 7, [
      [side * 50, -112],
      [side * 100, -150 + Math.sin(time * 3 + side) * 8],
    ])
  }
  fillEllipse(context, PALETTE.snowShade, 0, -48, 72, 56)
  fillEllipse(context, PALETTE.snow, 0, -54, 70, 54)
  fillEllipse(context, PALETTE.snow, 0, -122, 52, 46)
  fillEllipse(context, PALETTE.snow, 0, -188, 40)
  for (const y of [-134, -110, -62]) fillEllipse(context, PALETTE.ink, 0, y, 5)
  fillBox(context, look.color, [-42, -164, 84, 18], 9)
  fillBox(context, look.color, [14, -158, 20, 54], 6)
  drawEyes(context, time, -196, 14, 5)
  fillPolygon(context, PALETTE.flame, [
    [-2, -190],
    [-2, -178],
    [40, -180],
  ])
  fillBox(context, PALETTE.ink, [-44, -230, 88, 11], 5)
  fillBox(context, PALETTE.ink, [-28, -276, 56, 50], 5)
  fillBox(context, look.color, [-28, -242, 56, 11])
}

/**
 * Reindeer with a red nose.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawReindeer(context, time) {
  for (const x of [-46, -26, 22, 42]) {
    strokeLine(context, PALETTE.darkWood, 12, [
      [x, -66],
      [x + Math.sin(time * 6 + x) * 9, -6],
    ])
  }
  fillEllipse(context, PALETTE.wood, 0, -86, 68, 36)
  fillEllipse(context, PALETTE.snow, -68, -98, 11, 9)
  strokeLine(context, PALETTE.wood, 26, [
    [48, -98],
    [70, -146],
  ])
  for (const side of [-1, 1]) {
    strokeLine(context, PALETTE.lightWood, 6, [
      [72, -172],
      [72 + side * 20, -204],
      [72 + side * 14, -232],
    ])
    strokeLine(context, PALETTE.lightWood, 6, [
      [72 + side * 20, -204],
      [72 + side * 42, -220],
    ])
  }
  fillEllipse(context, PALETTE.wood, 80, -160, 30, 23)
  fillEllipse(context, PALETTE.ink, 84, -168, 4)
  fillEllipse(context, PALETTE.raspberry, 108, -156, 10)
}

/**
 * Penguin with a white belly.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawPenguin(context, time, look) {
  const flap = Math.sin(time * 6) * 10
  for (const side of [-1, 1]) {
    fillEllipse(context, PALETTE.flame, side * 20, -4, 20, 8)
    strokeLine(context, PALETTE.ink, 18, [
      [side * 40, -100],
      [side * (62 + flap / 2), -56 - flap],
    ])
  }
  fillEllipse(context, PALETTE.ink, 0, -78, 50, 76)
  fillEllipse(context, PALETTE.white, 0, -64, 35, 56)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.white, side * 13, -118, 15, 17)
  drawEyes(context, time, -118, 12, 5)
  fillPolygon(context, PALETTE.flame, [
    [-10, -106],
    [10, -106],
    [0, -92],
  ])
  fillBox(context, look.color, [-38, -90, 76, 14], 7)
}

/**
 * Fox sitting in the snow.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawFox(context, time) {
  const swing = Math.sin(time * 3) * 10
  strokeLine(context, PALETTE.fox, 32, [
    [32, -20],
    [84, -36 + swing],
  ])
  fillEllipse(context, PALETTE.white, 96, -42 + swing, 17, 14)
  fillEllipse(context, PALETTE.fox, 0, -46, 42, 48)
  fillEllipse(context, PALETTE.white, 0, -40, 22, 34)
  for (const side of [-1, 1]) {
    fillPolygon(context, PALETTE.fox, [
      [side * 12, -138],
      [side * 48, -176],
      [side * 46, -116],
    ])
    fillEllipse(context, PALETTE.darkWood, side * 18, -4, 15, 8)
  }
  fillPolygon(context, PALETTE.fox, [
    [-52, -138],
    [52, -138],
    [0, -72],
  ])
  fillEllipse(context, PALETTE.fox, 0, -132, 49, 26)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.white, side * 24, -110, 17, 11)
  drawEyes(context, time, -128, 20, 5)
  fillEllipse(context, PALETTE.ink, 0, -80, 8, 6)
}

/**
 * Owl with large eyes.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
export function drawOwl(context, time) {
  const flap = Math.sin(time * 8) * 16
  for (const side of [-1, 1]) {
    fillPolygon(context, PALETTE.darkWood, [
      [side * 28, -86],
      [side * 104, -98 - flap],
      [side * 86, -50 - flap / 2],
      [side * 28, -36],
    ])
    fillPolygon(context, PALETTE.wood, [
      [side * 14, -128],
      [side * 40, -150],
      [side * 42, -106],
    ])
  }
  fillEllipse(context, PALETTE.wood, 0, -68, 46, 66)
  fillEllipse(context, PALETTE.lightWood, 0, -44, 28, 36)
  for (const side of [-1, 1]) fillEllipse(context, PALETTE.gold, side * 19, -100, 20)
  drawEyes(context, time, -100, 18, 9)
  fillPolygon(context, PALETTE.flame, [
    [-7, -92],
    [7, -92],
    [0, -78],
  ])
}

/**
 * White bear of the pole.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
export function drawBear(context, time, look) {
  for (const side of [-1, 1]) {
    fillEllipse(context, PALETTE.snowShade, side * 42, -16, 32, 18)
    fillEllipse(context, PALETTE.snowShade, side * 74, -94 + Math.sin(time * 2 + side) * 6, 20, 38)
    fillEllipse(context, PALETTE.snowShade, side * 40, -212, 17)
    fillEllipse(context, PALETTE.blush, side * 40, -210, 8)
  }
  fillEllipse(context, PALETTE.snow, 0, -84, 76, 80)
  fillEllipse(context, PALETTE.snow, 0, -178, 58, 50)
  fillBox(context, look.color, [-54, -146, 108, 20], 10)
  fillEllipse(context, PALETTE.snowShade, 0, -164, 25, 19)
  fillEllipse(context, PALETTE.ink, 0, -172, 10, 7)
  drawEyes(context, time, -188, 23, 5)
  strokeArc(context, PALETTE.ink, 3, [0, -164, 9, 0.3, Math.PI - 0.3])
}
