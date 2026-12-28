/* Basic shapes used by every drawing of the films. */

const FULL_TURN = Math.PI * 2

/**
 * Fills an ellipse.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Fill colour.
 * @param {number} x Horizontal centre.
 * @param {number} y Vertical centre.
 * @param {number} radiusX Horizontal radius.
 * @param {number} [radiusY] Vertical radius, equal to the horizontal one by default.
 */
export function fillEllipse(context, color, x, y, radiusX, radiusY = radiusX) {
  context.fillStyle = color
  context.beginPath()
  context.ellipse(x, y, radiusX, radiusY, 0, 0, FULL_TURN)
  context.fill()
}

/**
 * Fills a rectangle with rounded corners.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Fill colour.
 * @param {number[]} box Left, top, width and height.
 * @param {number} [radius] Corner radius.
 */
export function fillBox(context, color, [left, top, width, height], radius = 0) {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(left, top, width, height, radius)
  context.fill()
}

/**
 * Fills a polygon.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Fill colour.
 * @param {number[][]} points Corners, as [x, y] pairs.
 */
export function fillPolygon(context, color, points) {
  context.fillStyle = color
  context.beginPath()
  for (const [x, y] of points) context.lineTo(x, y)
  context.closePath()
  context.fill()
}

/**
 * Draws a line through several points.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Line colour.
 * @param {number} width Line width.
 * @param {number[][]} points Points, as [x, y] pairs.
 */
export function strokeLine(context, color, width, points) {
  context.strokeStyle = color
  context.lineWidth = width
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  for (const [x, y] of points) context.lineTo(x, y)
  context.stroke()
}

/**
 * Draws an arc, used for smiles and closed eyes.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Line colour.
 * @param {number} width Line width.
 * @param {number[]} arc Centre x, centre y, radius, start angle and end angle.
 */
export function strokeArc(context, color, width, [x, y, radius, start, end]) {
  context.strokeStyle = color
  context.lineWidth = width
  context.lineCap = 'round'
  context.beginPath()
  context.arc(x, y, radius, start, end)
  context.stroke()
}

/**
 * Fills a star with rounded proportions.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {string} color Fill colour.
 * @param {number} x Horizontal centre.
 * @param {number} y Vertical centre.
 * @param {number} radius Distance from the centre to a tip.
 */
export function fillStar(context, color, x, y, radius) {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = (index * Math.PI) / 5 - Math.PI / 2
    const distance = index % 2 ? radius * 0.48 : radius
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance]
  })
  fillPolygon(context, color, points)
}
