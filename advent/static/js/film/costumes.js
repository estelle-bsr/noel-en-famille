/* Costumes added to the elf by the theme. The elf stands on the origin; the edge of the hat is at -178. */

import { PALETTE } from './palette.js'
import { fillBox, fillEllipse, fillPolygon, fillStar, strokeLine } from './shapes.js'

const HEAD_HEIGHT = -152
const CAPE = [
  [-34, -118],
  [34, -118],
  [78, -26],
  [-78, -26],
]
const PIRATE_HAT = [
  [-66, -176],
  [66, -176],
  [46, -226],
  [0, -244],
  [-46, -226],
]
const CROWN = [
  [-34, -186],
  [-40, -232],
  [-18, -210],
  [0, -242],
  [18, -210],
  [40, -232],
  [34, -186],
]

/** Parts drawn behind the elf. */
const BACK_PARTS = {
  heroes(context, time) {
    const swing = Math.sin(time * 4) * 8
    const points = CAPE.map(([x, y]) => [y > -50 ? x + swing : x, y])
    fillPolygon(context, '#16a59a', points)
  },
}

/** Parts drawn in front of the elf. */
const FRONT_PARTS = {
  pirates(context) {
    fillPolygon(context, PALETTE.ink, PIRATE_HAT)
    fillBox(context, PALETTE.gold, [-62, -184, 124, 8], 4)
    fillStar(context, PALETTE.gold, 0, -206, 13)
    const strap = [
      [-44, HEAD_HEIGHT - 12],
      [44, HEAD_HEIGHT + 2],
    ]
    strokeLine(context, PALETTE.ink, 3, strap)
    fillEllipse(context, PALETTE.ink, 16, HEAD_HEIGHT - 3, 12, 11)
  },
  creatures(context, time) {
    for (const side of [-1, 1]) {
      const tip = [side * 44 + Math.sin(time * 3) * 4, -246]
      strokeLine(context, '#5aa58c', 5, [[side * 16, -190], tip])
      fillEllipse(context, PALETTE.brightGold, ...tip, 9)
    }
  },
  kingdom(context) {
    fillPolygon(context, PALETTE.brightGold, CROWN)
    for (const x of [-20, 0, 20]) fillEllipse(context, PALETTE.ice, x, -196, 5)
  },
  puppies(context) {
    for (const side of [-1, 1]) {
      fillEllipse(context, PALETTE.wood, side * 46, -160, 13, 30)
      fillEllipse(context, PALETTE.lightWood, side * 46, -154, 7, 19)
    }
    fillEllipse(context, PALETTE.ink, 0, HEAD_HEIGHT + 8, 7, 5)
  },
  heroes(context, time) {
    fillBox(context, '#16a59a', [-40, HEAD_HEIGHT - 14, 80, 23], 11)
    const isClosed = time % 3.4 < 0.14
    for (const side of [-1, 1]) {
      fillEllipse(context, PALETTE.white, side * 16, HEAD_HEIGHT - 2, 9, 8)
      fillEllipse(context, PALETTE.ink, side * 16, HEAD_HEIGHT - 2, 4, isClosed ? 1 : 4)
    }
  },
  enchantedForest(context) {
    for (let rank = -3; rank <= 3; rank++) {
      fillEllipse(
        context,
        rank % 2 ? PALETTE.lightPine : PALETTE.pine,
        rank * 14,
        -186 - (3 - Math.abs(rank)) * 2,
        10,
        14,
      )
    }
    for (const x of [-22, 4, 28]) fillEllipse(context, PALETTE.raspberry, x, -184, 5)
  },
}

/**
 * Draws an elf dressed for the theme.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{theme: string}} look Tastes of the child.
 * @param {() => void} drawElf Function that draws the elf itself.
 */
export function drawWithCostume(context, time, look, drawElf) {
  BACK_PARTS[look.theme]?.(context, time)
  drawElf()
  FRONT_PARTS[look.theme]?.(context, time)
}
