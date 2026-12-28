/* People of the Nativity story. Each one stands on the origin, about 200 units tall. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, strokeArc, strokeLine } from './shapes.js'

const SKIN = '#d9a577'
const GREY_BEARD = '#d8d3cc'
const BROWN_BEARD = '#5c3a28'
const ROBE = [
  [-30, -128],
  [30, -128],
  [56, -4],
  [-56, -4],
]
const WING = [
  [14, -120],
  [96, -190],
  [104, -96],
  [30, -58],
]
const MITRE = [
  [-34, -196],
  [-38, -236],
  [0, -276],
  [38, -236],
  [34, -196],
]
const CROWN = [
  [-32, -192],
  [-38, -228],
  [-16, -210],
  [0, -234],
  [16, -210],
  [38, -228],
  [32, -192],
]

/** Headgear, drawn in front of the face. */
const HEADGEAR = {
  scarf(context, color) {
    fillBox(context, color, [-42, -204, 84, 24], 12)
  },
  crown(context) {
    fillPolygon(context, PALETTE.brightGold, CROWN)
  },
  mitre(context) {
    fillPolygon(context, PALETTE.white, MITRE)
    fillBox(context, PALETTE.brightGold, [-4, -262, 8, 62])
    fillBox(context, PALETTE.brightGold, [-20, -236, 40, 8])
  },
  candles(context) {
    fillBox(context, PALETTE.pine, [-38, -204, 76, 14], 7)
    for (const x of [-26, 0, 26]) {
      fillBox(context, PALETTE.white, [x - 4, -228, 8, 26])
      fillEllipse(context, PALETTE.flame, x, -236, 5, 9)
    }
  },
}

/**
 * Draws the face of a person.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {string} [beard] Colour of the beard, if any.
 */
function drawFace(context, time, beard) {
  if (beard) fillEllipse(context, beard, 0, -146, 34, 32)
  fillEllipse(context, SKIN, 0, -166, 34, beard ? 26 : 34)
  const height = time % 3.7 < 0.14 ? 1 : 4
  for (const side of [-1, 1]) {
    fillEllipse(context, PALETTE.ink, side * 12, -170, 4, height)
    fillEllipse(context, PALETTE.blush, side * 21, -158, 6, 4)
  }
  strokeArc(context, PALETTE.ink, 3, [0, -160, 9, 0.3, Math.PI - 0.3])
}

/**
 * Creates the drawing of a person.
 * @param {object} style Clothes and accessories.
 * @param {string} style.robe Colour of the robe.
 * @param {string} style.veil Colour of the veil or of the hair.
 * @param {string} [style.beard] Colour of the beard.
 * @param {string} [style.headgear] Key of HEADGEAR.
 * @param {boolean} [style.hasStaff] Whether the person holds a staff.
 * @param {boolean} [style.hasGift] Whether the person holds a precious box.
 * @returns {(context: CanvasRenderingContext2D, time: number) => void} Drawing.
 */
function createPerson({ robe, veil, beard, headgear, hasStaff, hasGift }) {
  return (context, time) => {
    if (hasStaff) {
      strokeLine(context, PALETTE.darkWood, 7, [
        [66, 0],
        [66, -196],
      ])
      strokeArc(context, PALETTE.darkWood, 7, [52, -196, 14, Math.PI, 0])
    }
    fillEllipse(context, veil, 0, -160, 45, 48)
    fillBox(context, veil, [-45, -160, 90, 62], 14)
    fillPolygon(context, robe, ROBE)
    fillBox(context, PALETTE.gold, [-40, -76, 80, 9], 4)
    for (const side of [-1, 1]) {
      const hand = hasStaff && side === 1 ? [64, -104] : [side * 12, -88]
      strokeLine(context, robe, 20, [[side * 28, -114], [side * 40, -88], hand])
      fillEllipse(context, SKIN, ...hand, 9)
    }
    drawFace(context, time, beard)
    if (headgear) HEADGEAR[headgear](context, veil)
    if (hasGift) {
      fillBox(context, PALETTE.brightGold, [-22, -98, 44, 28], 5)
      fillEllipse(context, PALETTE.raspberry, 0, -84, 6)
    }
  }
}

/**
 * Angel with moving wings and a halo.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawAngel(context, time) {
  const flap = Math.sin(time * 2) * 6
  context.globalAlpha = 0.2
  fillEllipse(context, PALETTE.gold, 0, -120, 140)
  context.globalAlpha = 1
  for (const side of [-1, 1]) {
    const wing = WING.map(([x, y], rank) => [side * x, rank === 1 ? y - flap : y])
    fillPolygon(context, PALETTE.snow, wing)
  }
  context.strokeStyle = PALETTE.brightGold
  context.lineWidth = 6
  context.beginPath()
  context.ellipse(0, -224, 32, 9, 0, 0, Math.PI * 2)
  context.stroke()
  createPerson({ robe: PALETTE.white, veil: PALETTE.lightWood })(context, time)
}

export const NATIVITY_PEOPLE = {
  mary: createPerson({ robe: '#3b6fb5', veil: '#cfe0f5' }),
  joseph: createPerson({ robe: '#8a5a3c', veil: '#c98f5f', beard: BROWN_BEARD, headgear: 'scarf', hasStaff: true }),
  elizabeth: createPerson({ robe: '#7a5a8c', veil: '#e6dcef' }),
  zechariah: createPerson({ robe: '#4f6f8f', veil: '#e8e2d0', beard: GREY_BEARD, headgear: 'scarf' }),
  prophet: createPerson({ robe: '#a8763a', veil: '#efe3c8', beard: GREY_BEARD, hasStaff: true }),
  messenger: createPerson({ robe: '#a83a3a', veil: '#5c3a28' }),
  innkeeper: createPerson({ robe: '#5f7a4a', veil: '#5c3a28', beard: BROWN_BEARD }),
  shepherd: createPerson({ robe: '#6f7f4f', veil: '#e8d9b8', beard: BROWN_BEARD, headgear: 'scarf', hasStaff: true }),
  youngShepherd: createPerson({ robe: '#b5803f', veil: '#c9563f', headgear: 'scarf', hasStaff: true }),
  redKing: createPerson({ robe: '#a8324f', veil: '#5c3a28', beard: BROWN_BEARD, headgear: 'crown', hasGift: true }),
  greenKing: createPerson({ robe: '#2f7a5a', veil: '#2a1a2e', beard: '#2a1a2e', headgear: 'crown', hasGift: true }),
  purpleKing: createPerson({ robe: '#6a4a9c', veil: '#e8e2d0', beard: GREY_BEARD, headgear: 'crown', hasGift: true }),
  nicholas: createPerson({ robe: '#a8324f', veil: '#e8e2d0', beard: GREY_BEARD, headgear: 'mitre', hasStaff: true }),
  lucy: createPerson({ robe: '#ffffff', veil: '#e0b860', headgear: 'candles' }),
  francis: createPerson({ robe: '#7a5a3c', veil: '#5c3a28', beard: BROWN_BEARD }),
  angel: drawAngel,
}
