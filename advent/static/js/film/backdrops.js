/* Backdrops of the films, 1280 by 720 units. */

import { drawTree, twinkle } from './objects.js'
import { PALETTE } from './palette.js'
import { NATIVITY_BACKDROPS } from './nativity-backdrops.js'
import { getScenery } from './scenery.js'
import { fillBox, fillEllipse, fillPolygon, strokeLine } from './shapes.js'
import { FILM_HEIGHT, FILM_WIDTH, drawSky, scatter } from './sky.js'

const SNOWFLAKE_COUNT = 70

/**
 * Draws the moon.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} x Horizontal centre.
 */
function drawMoon(context, x) {
  context.globalAlpha = 0.15
  fillEllipse(context, PALETTE.gold, x, 130, 98)
  context.globalAlpha = 1
  fillEllipse(context, PALETTE.gold, x, 130, 62)
}

/**
 * Draws the falling snow.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 */
function drawSnowfall(context, time) {
  context.globalAlpha = 0.85
  for (let rank = 1; rank <= SNOWFLAKE_COUNT; rank++) {
    const fall = (scatter(rank, 0.733) + time * (0.05 + (rank % 5) * 0.012)) % 1
    const drift = Math.sin(time + rank) * 16
    fillEllipse(context, PALETTE.white, scatter(rank, 0.618) * FILM_WIDTH + drift, fall * FILM_HEIGHT, 2 + (rank % 4))
  }
  context.globalAlpha = 1
}

/**
 * Draws the snowy ground.
 * @param {CanvasRenderingContext2D} context Drawing context.
 */
function drawSnowyGround(context) {
  fillEllipse(context, PALETTE.snowShade, 300, 730, 640, 230)
  fillEllipse(context, PALETTE.snowShade, 1080, 740, 560, 220)
  fillEllipse(context, PALETTE.snow, 640, 800, 1000, 260)
}

/**
 * Draws a house with a snowy roof.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} x Left side of the house.
 * @param {number} y Top of the walls.
 * @param {string} color Colour of the walls.
 */
function drawHouse(context, x, y, color) {
  fillBox(context, PALETTE.darkWood, [x + 100, y - 84, 24, 60])
  fillBox(context, color, [x, y, 150, 130])
  fillPolygon(context, PALETTE.snow, [
    [x - 18, y + 6],
    [x + 75, y - 82],
    [x + 168, y + 6],
  ])
  fillBox(context, PALETTE.brightGold, [x + 22, y + 32, 34, 36], 4)
  fillBox(context, PALETTE.brightGold, [x + 94, y + 32, 34, 36], 4)
  fillBox(context, PALETTE.darkWood, [x + 60, y + 78, 32, 52], [14, 14, 0, 0])
}

/**
 * Draws small trees in the distance.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number[][]} places Position and scale of each tree.
 * @param {string} color Colour of the trees.
 */
function drawDistantTrees(context, places, color) {
  for (const [x, y, scale] of places) {
    for (const [height, width] of [
      [0, 60],
      [-50, 46],
      [-96, 32],
    ])
      fillPolygon(context, color, [
        [x - width * scale, y + height * scale],
        [x + width * scale, y + height * scale],
        [x, y + (height - 90) * scale],
      ])
  }
}

/**
 * Draws a wooden room with its floor and window.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {string} wall Colour of the wall.
 * @param {{theme: string}} look Tastes of the child.
 */
function drawRoom(context, time, wall, look) {
  drawSky(context, time, getScenery(look).night)
  drawSnowfall(context, time)
  context.fillStyle = wall
  context.beginPath()
  context.rect(0, 0, FILM_WIDTH, FILM_HEIGHT)
  context.roundRect(160, 110, 220, 230, 12)
  context.fill('evenodd')
  context.strokeStyle = PALETTE.lightWood
  context.lineWidth = 14
  context.strokeRect(160, 110, 220, 230)
  strokeLine(context, PALETTE.lightWood, 8, [
    [270, 110],
    [270, 340],
  ])
  fillBox(context, PALETTE.darkWood, [0, 540, FILM_WIDTH, 180])
  fillBox(context, PALETTE.wood, [0, 532, FILM_WIDTH, 14])
}

/**
 * Hangs a row of lights at the top of the picture.
 * @param {CanvasRenderingContext2D} context Drawing context.
 * @param {number} time Seconds since the beginning.
 * @param {{color: string}} look Tastes of the child.
 */
function drawGarland(context, time, look) {
  const points = Array.from({ length: 27 }, (_, index) => [index * 50 - 10, 34 + Math.abs(Math.sin(index * 0.52)) * 34])
  strokeLine(context, PALETTE.pine, 7, points)
  points.forEach(([x, y], rank) => {
    context.globalAlpha = twinkle(time, rank)
    fillEllipse(context, rank % 2 ? PALETTE.brightGold : look.color, x, y + 11, 8, 11)
  })
  context.globalAlpha = 1
}

/** Every backdrop, by name. Each receives the context, the time and the child's tastes. */
export const BACKDROPS = {
  ...NATIVITY_BACKDROPS,
  village(context, time, look) {
    drawSky(context, time, getScenery(look).night)
    drawMoon(context, 1090)
    drawSnowyGround(context)
    drawHouse(context, 60, 410, PALETTE.plum)
    drawHouse(context, 250, 440, PALETTE.wood)
    drawHouse(context, 1080, 420, PALETTE.darkPlum)
    drawSnowfall(context, time)
  },
  forest(context, time, look) {
    drawSky(context, time, getScenery(look).dawn)
    const distant = [40, 190, 330, 480, 800, 950, 1090, 1230].map((x, rank) => [x, 560, 1.4 + (rank % 3) * 0.3])
    drawDistantTrees(context, distant, PALETTE.darkPlum)
    drawSnowyGround(context)
    const near = [
      [110, 640, 1.6],
      [1190, 650, 1.8],
    ]
    drawDistantTrees(context, near, PALETTE.pine)
    drawSnowfall(context, time)
  },
  northPole(context, time, look) {
    drawSky(context, time, getScenery(look).polar)
    context.globalAlpha = 0.3
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      const points = Array.from({ length: 33 }, (_, index) => [
        index * 40,
        130 + ribbon * 46 + Math.sin(index / 4 + time * 0.6 + ribbon) * 36,
      ])
      strokeLine(context, ribbon % 2 ? PALETTE.ice : PALETTE.lightPine, 34, points)
    }
    context.globalAlpha = 1
    for (const [x, height] of [
      [120, 190],
      [330, 130],
      [1010, 210],
      [1190, 150],
    ])
      fillPolygon(context, PALETTE.ice, [
        [x - 130, 580],
        [x - 20, 580 - height],
        [x + 40, 600 - height],
        [x + 140, 580],
      ])
    drawSnowyGround(context)
    drawSnowfall(context, time)
  },
  workshop(context, time, look) {
    drawRoom(context, time, getScenery(look).workshopWall, look)
    drawGarland(context, time, look)
    fillBox(context, PALETTE.wood, [860, 250, 340, 14])
    const boxes = [PALETTE.raspberry, PALETTE.lightPine, PALETTE.brightGold, look.color]
    boxes.forEach((color, rank) => {
      const left = 880 + rank * 78
      fillBox(context, color, [left, 190, 58, 60], 5)
      fillBox(context, PALETTE.gold, [left + 25, 190, 8, 60])
    })
  },
  livingRoom(context, time, look) {
    drawRoom(context, time, getScenery(look).homeWall, look)
    drawGarland(context, time, look)
    fillBox(context, PALETTE.lightWood, [700, 270, 300, 28], 6)
    fillBox(context, PALETTE.wood, [720, 298, 260, 242])
    fillBox(context, PALETTE.ink, [760, 350, 180, 190], [90, 90, 0, 0])
    for (const [x, height] of [
      [815, 60],
      [850, 92],
      [885, 66],
    ])
      fillEllipse(context, PALETTE.flame, x, 530 - height * 0.6, 24, height * (0.6 + Math.sin(time * 8 + x) * 0.05))
    fillEllipse(context, PALETTE.brightGold, 850, 500, 14, 28)
    fillBox(context, PALETTE.darkWood, [780, 526, 140, 16], 8)
  },
  clouds(context, time, look) {
    drawSky(context, time, getScenery(look).clouds)
    drawMoon(context, 230)
    for (let rank = 0; rank < 7; rank++) {
      const x = ((rank * 230 + time * 26) % (FILM_WIDTH + 400)) - 200
      const y = 590 + (rank % 3) * 40
      context.globalAlpha = 0.9
      for (const [offset, radius] of [
        [-70, 48],
        [0, 72],
        [76, 52],
      ])
        fillEllipse(context, rank % 2 ? PALETTE.snow : PALETTE.snowShade, x + offset, y, radius * 1.4, radius)
    }
    context.globalAlpha = 1
  },
  market(context, time, look) {
    drawSky(context, time, getScenery(look).night)
    drawSnowyGround(context)
    for (const [x, color] of [
      [90, PALETTE.raspberry],
      [960, look.color],
    ]) {
      fillBox(context, PALETTE.wood, [x, 330, 230, 230])
      fillBox(context, PALETTE.brightGold, [x + 20, 390, 190, 80])
      fillBox(context, PALETTE.lightWood, [x - 10, 466, 250, 20], 4)
      for (let stripe = 0; stripe < 5; stripe++)
        fillPolygon(context, stripe % 2 ? PALETTE.snow : color, [
          [x - 20 + stripe * 54, 390],
          [x + 34 + stripe * 54, 390],
          [x + 46 + stripe * 46, 320],
          [x + stripe * 46, 320],
        ])
    }
    context.save()
    context.translate(640, 560)
    context.scale(1.25, 1.25)
    drawTree(context, time, look)
    context.restore()
    drawGarland(context, time, look)
    drawSnowfall(context, time)
  },
}
