/* Landscapes of the Nativity story: starry nights without snow. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse } from './shapes.js'
import { drawSky } from './sky.js'

const EVENING = ['#141a45', '#c9785a']
const NIGHT = ['#0b1035', '#4a4a86']
const SAND = '#c9a06a'
const DARK_SAND = '#a07a4e'

/**
 * Draws the hills of sand.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawHills(context) {
  fillEllipse(context, DARK_SAND, 220, 700, 560, 200)
  fillEllipse(context, DARK_SAND, 1100, 710, 560, 210)
  fillEllipse(context, SAND, 640, 810, 1000, 270)
}

/**
 * Draws a village of flat-roofed houses.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawFlatHouses(context) {
  for (const [x, y, width, height, color] of [
    [40, 400, 150, 170, '#d9b98a'],
    [170, 450, 130, 120, '#c4a071'],
    [940, 440, 130, 130, '#c4a071'],
    [1050, 390, 170, 180, '#d9b98a'],
  ]) {
    fillBox(context, color, [x, y, width, height])
    fillBox(context, '#e8cfa6', [x - 6, y - 10, width + 12, 14], 3)
    fillBox(context, PALETTE.darkWood, [x + 20, y + height - 62, 36, 62], [18, 18, 0, 0])
    fillBox(context, PALETTE.brightGold, [x + width - 48, y + 34, 26, 30], [13, 13, 0, 0])
  }
}

export const NATIVITY_BACKDROPS = {
  hills(context, time) {
    drawSky(context, time, NIGHT)
    drawHills(context)
  },
  nazareth(context, time) {
    drawSky(context, time, EVENING)
    drawHills(context)
    drawFlatHouses(context)
  },
  bethlehem(context, time) {
    drawSky(context, time, NIGHT)
    drawHills(context)
    drawFlatHouses(context)
  },
}
