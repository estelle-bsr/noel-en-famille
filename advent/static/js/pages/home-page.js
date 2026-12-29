/* Home page: pictures of the two parts, calendar and gifts. */

import { cleanComfort } from '../core/comfort.js'
import { COLORS } from '../core/state.js'
import { DEFAULT_THEME } from '../core/themes.js'
import { drawShot } from '../film/scene.js'
import { createElement, getElement, showNotice, startPage } from '../page.js'
import { quitApplication } from '../storage.js'

const PICTURE_TIME = 2
const PICTURE_PROGRESS = 0.5
const PICTURES = {
  'picture-children': {
    color: 'raspberry',
    shot: {
      backdrop: 'village',
      actors: [
        { name: 'tree', x: 640, y: 600, scale: 1.1, motion: 'still' },
        { name: 'elf', x: 430, y: 610, scale: 1.1, motion: 'still' },
        { name: 'snowman', x: 860, y: 610, scale: 0.9, motion: 'still' },
      ],
    },
  },
  'picture-adults': {
    color: 'forest',
    shot: {
      backdrop: 'livingRoom',
      actors: [
        { name: 'gift', x: 230, y: 620, scale: 1.3, motion: 'still' },
        { name: 'gift', x: 420, y: 650, scale: 0.9, motion: 'still' },
        { name: 'gift', x: 570, y: 630, scale: 1.1, motion: 'still' },
      ],
    },
  },
}

/** Stops the application, then says that the tab can be closed. */
async function quit() {
  try {
    await quitApplication()
  } catch {
    showNotice('L’application est déjà fermée. Vous pouvez fermer cet onglet.')
    return
  }
  const message = 'L’application est fermée et vos données sont enregistrées. Vous pouvez fermer cet onglet.'
  getElement('content').replaceChildren(createElement('p', { className: 'panel' }, message))
}

startPage(() => {
  for (const [id, { color, shot }] of Object.entries(PICTURES)) {
    const look = { color: COLORS[color].value, interest: 'music', theme: DEFAULT_THEME, comfort: cleanComfort() }
    drawShot(getElement(id).getContext('2d'), shot, PICTURE_TIME, PICTURE_PROGRESS, look)
  }
  // The button only exists in the downloaded edition.
  getElement('quit')?.addEventListener('click', quit)
})
