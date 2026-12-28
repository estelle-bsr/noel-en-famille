/* Comfort settings of a child, and texts prepared for reading aloud. */

/** Settings offered to parents. They describe a need, never a diagnosis. */
export const COMFORT_OPTIONS = {
  readAloud: { label: 'Lire les questions et les films à voix haute' },
  largeText: { label: 'Texte agrandi et espacé, boutons plus grands' },
  calm: { label: 'Mode calme : une seule question, images fixes, musique douce' },
  colorBlind: { label: 'Couleurs adaptées au daltonisme' },
}

const SPOKEN_SYMBOLS = [
  [/= \?/g, 'égale combien ?'],
  [/_{2,}/g, '… mot à trouver …'],
  [/\+/g, 'plus'],
  [/−/g, 'moins'],
  [/×/g, 'fois'],
  [/÷/g, 'divisé par'],
  [/=/g, 'égale'],
]

/**
 * Keeps the known comfort settings.
 * @param {object | undefined} comfort Settings to clean.
 * @returns {Record<string, boolean>} Every setting, off by default.
 */
export function cleanComfort(comfort) {
  return Object.fromEntries(Object.keys(COMFORT_OPTIONS).map((option) => [option, comfort?.[option] === true]))
}

/**
 * Replaces the signs that voices skip or misread with words.
 * @param {string} text Text of an exercise.
 * @returns {string} Text to read aloud.
 */
export function toSpeech(text) {
  return SPOKEN_SYMBOLS.reduce((result, [symbol, words]) => result.replaceAll(symbol, words), text)
}
