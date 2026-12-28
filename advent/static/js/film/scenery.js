/* Colours of the skies and walls for each theme, from top to bottom. */

import { PALETTE } from './palette.js'

const CLASSIC = {
  night: [PALETTE.nightTop, PALETTE.nightBottom],
  dawn: [PALETTE.dawnTop, PALETTE.dawnBottom],
  polar: [PALETTE.polarTop, PALETTE.polarBottom],
  clouds: [PALETTE.nightTop, PALETTE.polarBottom],
  workshopWall: PALETTE.darkPlum,
  homeWall: PALETTE.plum,
}

const SCENERY = {
  classic: CLASSIC,
  nativity: CLASSIC,
  pirates: {
    night: ['#06222f', '#1f6f78'],
    dawn: ['#0d3b4c', '#e0a458'],
    polar: ['#04202c', '#2b8a92'],
    clouds: ['#06222f', '#2b8a92'],
    workshopWall: '#1b3f4a',
    homeWall: '#245663',
  },
  creatures: {
    night: ['#1b1445', '#4b7f6b'],
    dawn: ['#35236b', '#e79bc0'],
    polar: ['#14224f', '#5aa58c'],
    clouds: ['#1b1445', '#7a86d1'],
    workshopWall: '#33285e',
    homeWall: '#3f5f63',
  },
  kingdom: {
    night: ['#1a1d52', '#7d7fc4'],
    dawn: ['#3a3277', '#f0b6d2'],
    polar: ['#16255c', '#86b4e0'],
    clouds: ['#1a1d52', '#a9b9ec'],
    workshopWall: '#3b3a78',
    homeWall: '#5a4a8c',
  },
  puppies: {
    night: ['#2a1a2e', '#a8553a'],
    dawn: ['#4a2440', '#f2b263'],
    polar: ['#22304f', '#c08a62'],
    clouds: ['#2a1a2e', '#c98a5a'],
    workshopWall: '#5b3328',
    homeWall: '#7a4632',
  },
  heroes: {
    night: ['#0f0a33', '#6a2a8c'],
    dawn: ['#1d1150', '#f0803c'],
    polar: ['#0a1240', '#4a4fc4'],
    clouds: ['#0f0a33', '#5a4fd0'],
    workshopWall: '#2a1c66',
    homeWall: '#4c2478',
  },
  enchantedForest: {
    night: ['#0c2420', '#3f6b4a'],
    dawn: ['#1a3a34', '#d9b86a'],
    polar: ['#0b2530', '#4f8f7a'],
    clouds: ['#0c2420', '#5d8f86'],
    workshopWall: '#2b4032',
    homeWall: '#3b5238',
  },
}

/**
 * Gives the colours of a theme.
 * @param {{theme: string}} look Tastes of the child.
 * @returns {object} Skies and walls.
 */
export function getScenery(look) {
  return SCENERY[look.theme]
}
