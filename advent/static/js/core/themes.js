/* Themes of the calendar. Every universe is original: no character or name of an existing brand. */

export const DEFAULT_THEME = 'classic'
export const NATIVITY = 'nativity'

/** Messages offered at the end of the Nativity. */
export const SANTA_MESSAGE = 'santa'
export const FAMILY_MESSAGE = 'family'

export const THEMES = {
  classic: { label: 'Noël classique' },
  nativity: { label: 'La Nativité (Noël chrétien)' },
  pirates: { label: 'Pirates des glaces' },
  creatures: { label: 'Petites créatures' },
  kingdom: { label: 'Royaume des neiges' },
  puppies: { label: 'Chiots de Noël' },
  heroes: { label: 'Super-héros de l’hiver' },
  enchantedForest: { label: 'Forêt enchantée' },
}

/**
 * Names the progress of the calendar, which depends on the story told.
 * @param {string} theme Theme key.
 * @param {number} count Finished doors.
 * @param {number} total Every door.
 * @returns {string} Text shown above the board.
 */
export function describeProgress(theme, count, total) {
  const subject = theme === NATIVITY ? 'Figures arrivées dans la crèche' : 'Étincelles rendues à l’étoile'
  return `${subject} : ${count} sur ${total}`
}
