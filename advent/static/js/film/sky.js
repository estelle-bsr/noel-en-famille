/* Starry sky shared by every landscape. */

import { twinkle } from './objects.js'
import { PALETTE } from './palette.js'
import { fillEllipse } from './shapes.js'

export const FILM_WIDTH = 1280
export const FILM_HEIGHT = 720

const STAR_COUNT = 60

/**
 * Gives a scattered but repeatable position, so that a frame can be drawn again identically.
 * @param {number} rank Rank of the element.
 * @param {number} factor Number that changes the distribution.
 * @returns {number} Value from 0 to 1.
 */
export function scatter(rank, factor) {
  return (rank * factor) % 1
}

/**
 * Fills the sky with a gradient and stars.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {string[]} colors Colours at the top and at the bottom.
 */
export function drawSky(context, time, [top, bottom]) {
  const gradient = context.createLinearGradient(0, 0, 0, FILM_HEIGHT)
  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)
  context.fillStyle = gradient
  context.fillRect(0, 0, FILM_WIDTH, FILM_HEIGHT)
  for (let rank = 1; rank <= STAR_COUNT; rank++) {
    context.globalAlpha = twinkle(time / 2, rank)
    fillEllipse(context, PALETTE.gold, scatter(rank, 0.618) * FILM_WIDTH, scatter(rank, 0.377) * 400, 1 + (rank % 3))
  }
  context.globalAlpha = 1
}
