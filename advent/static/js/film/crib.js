/* Crib of the Nativity theme: one more figure for each finished door. */

import { drawShot } from './scene.js'

const STILL_TIME = 2

/** Figures in their order of arrival. */
export const CRIB_FIGURES = [
  { label: 'l’étable', name: 'stable', x: 640, y: 600, scale: 1.25 },
  { label: 'la paille', name: 'straw', x: 640, y: 612, scale: 1.3 },
  { label: 'un palmier', name: 'palm', x: 1140, y: 590, scale: 1 },
  { label: 'une lanterne', name: 'lantern', x: 420, y: 690, scale: 0.45 },
  { label: 'l’ange Gabriel', name: 'angel', x: 300, y: 330, scale: 0.8 },
  { label: 'un mouton', name: 'sheep', x: 150, y: 655, scale: 0.9 },
  { label: 'un deuxième mouton', name: 'sheep', x: 60, y: 625, scale: 0.75 },
  { label: 'un olivier', name: 'oliveTree', x: 60, y: 560, scale: 1.1 },
  { label: 'un berger', name: 'shepherd', x: 245, y: 625, scale: 0.85 },
  { label: 'un agneau', name: 'sheep', x: 500, y: 695, scale: 0.55 },
  { label: 'un deuxième olivier', name: 'oliveTree', x: 1235, y: 560, scale: 0.8 },
  { label: 'le feu des bergers', name: 'campfire', x: 130, y: 690, scale: 0.8 },
  { label: 'une deuxième lanterne', name: 'lantern', x: 870, y: 690, scale: 0.45 },
  { label: 'le chien des bergers', name: 'dog', x: 280, y: 695, scale: 0.6 },
  { label: 'l’âne', name: 'donkey', x: 400, y: 606, scale: 0.85 },
  { label: 'un jeune berger', name: 'youngShepherd', x: 1020, y: 640, scale: 0.75 },
  { label: 'la mangeoire', name: 'manger', x: 640, y: 650, scale: 1 },
  { label: 'le bœuf', name: 'ox', x: 880, y: 606, scale: 0.85, isFlipped: true },
  { label: 'Joseph', name: 'joseph', x: 728, y: 640, scale: 0.95 },
  { label: 'Marie', name: 'mary', x: 550, y: 640, scale: 0.9 },
  { label: 'un deuxième ange', name: 'angel', x: 980, y: 330, scale: 0.8 },
  { label: 'l’étoile', name: 'star', x: 640, y: 90, scale: 0.8 },
  { label: 'les mages, au loin', name: 'camel', x: 1170, y: 660, scale: 0.6, isFlipped: true },
  { label: 'l’enfant Jésus', name: 'jesus', x: 640, y: 651, scale: 1 },
]

/**
 * Draws the crib with the figures that have arrived.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} count Number of figures.
 * @param {object} look Tastes of the child.
 */
export function drawCrib(context, count, look) {
  const actors = CRIB_FIGURES.slice(0, count)
    .toSorted((first, second) => first.y - second.y)
    .map((figure) => ({ ...figure, motion: 'still' }))
  drawShot(context, { backdrop: 'hills', actors }, STILL_TIME, 0.5, look)
}
