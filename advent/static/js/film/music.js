/* Music of the films: traditional tunes in the public domain, played by the browser. */

const REST = null
const FIRST_NOTE_DELAY = 0.1
const VOLUME = 0.16
const RELEASE = 0.5

/** Tunes: seconds per beat, then [MIDI note, beats] pairs. */
export const MELODIES = {
  jingle: {
    beat: 0.34,
    notes: [
      [76, 1],
      [76, 1],
      [76, 2],
      [76, 1],
      [76, 1],
      [76, 2],
      [76, 1],
      [79, 1],
      [72, 1.5],
      [74, 0.5],
      [76, 4],
      [77, 1],
      [77, 1],
      [77, 1.5],
      [77, 0.5],
      [77, 1],
      [76, 1],
      [76, 1.5],
      [76, 0.5],
      [79, 1],
      [79, 1],
      [77, 1],
      [74, 1],
      [72, 4],
    ],
  },
  tree: {
    beat: 0.56,
    notes: [
      [67, 1],
      [72, 0.75],
      [72, 0.25],
      [72, 1],
      [74, 1],
      [76, 0.75],
      [76, 0.25],
      [76, 1.5],
      [76, 0.5],
      [74, 0.5],
      [76, 0.5],
      [77, 1],
      [71, 1],
      [74, 1],
      [72, 1],
      [REST, 1],
    ],
  },
  silent: {
    beat: 0.48,
    notes: [
      [67, 1.5],
      [69, 0.5],
      [67, 1],
      [64, 3],
      [67, 1.5],
      [69, 0.5],
      [67, 1],
      [64, 3],
      [74, 2],
      [74, 1],
      [71, 3],
      [72, 2],
      [72, 1],
      [67, 3],
      [69, 2],
      [69, 1],
      [72, 1.5],
      [71, 0.5],
      [69, 1],
      [67, 1.5],
      [69, 0.5],
      [67, 1],
      [64, 3],
    ],
  },
  angels: {
    beat: 0.42,
    notes: [
      [64, 1],
      [64, 1],
      [64, 1],
      [67, 1],
      [67, 1.5],
      [65, 0.5],
      [64, 2],
      [64, 1],
      [62, 1],
      [64, 1],
      [67, 1],
      [64, 1.5],
      [62, 0.5],
      [60, 2],
      [67, 2],
      [69, 0.5],
      [67, 0.5],
      [65, 0.5],
      [64, 0.5],
      [65, 2],
      [67, 0.5],
      [65, 0.5],
      [64, 0.5],
      [62, 0.5],
      [64, 2],
      [65, 0.5],
      [64, 0.5],
      [62, 0.5],
      [60, 0.5],
      [62, 1.5],
      [55, 0.5],
      [55, 2],
      [60, 1],
      [62, 1],
      [64, 1],
      [65, 1],
      [64, 2],
      [62, 2],
    ],
  },
  faithful: {
    beat: 0.5,
    notes: [
      [60, 1],
      [60, 2],
      [55, 1],
      [60, 1],
      [62, 2],
      [55, 2],
      [64, 1],
      [62, 1],
      [64, 1],
      [65, 1],
      [64, 2],
      [62, 1],
      [60, 1],
      [60, 2],
      [59, 1],
      [57, 1],
      [59, 1],
      [60, 1],
      [62, 1],
      [64, 1],
      [59, 2],
      [57, 1.5],
      [55, 0.5],
      [55, 3],
      [REST, 1],
    ],
  },
  wish: {
    beat: 0.42,
    notes: [
      [67, 1],
      [72, 1],
      [72, 0.5],
      [74, 0.5],
      [72, 0.5],
      [71, 0.5],
      [69, 1],
      [69, 1],
      [69, 1],
      [74, 1],
      [74, 0.5],
      [76, 0.5],
      [74, 0.5],
      [72, 0.5],
      [71, 1],
      [67, 1],
      [67, 1],
      [76, 1],
      [76, 0.5],
      [77, 0.5],
      [76, 0.5],
      [74, 0.5],
      [72, 1],
      [69, 1],
      [67, 0.5],
      [67, 0.5],
      [69, 1],
      [74, 1],
      [71, 1],
      [72, 2],
    ],
  },
}

/**
 * Converts a MIDI note to its frequency.
 * @param {number} note MIDI number, 69 being the A at 440 Hz.
 * @returns {number} Frequency in hertz.
 */
export function getFrequency(note) {
  return 440 * 2 ** ((note - 69) / 12)
}

/**
 * Lists the notes to play, repeating the tune until the film ends.
 * @param {string} name Name of the tune.
 * @param {number} duration Length of the film, in seconds.
 * @returns {{note: number, start: number, length: number}[]} Notes in order.
 */
export function scheduleMelody(name, duration) {
  const { beat, notes } = MELODIES[name]
  const schedule = []
  let start = FIRST_NOTE_DELAY
  for (let rank = 0; start < duration - RELEASE; rank = (rank + 1) % notes.length) {
    const [note, beats] = notes[rank]
    const length = beats * beat
    if (note !== REST) schedule.push({ note, start, length })
    start += length
  }
  return schedule
}

/**
 * Plays one bell-like note.
 * @param {AudioContext} audio Audio context.
 * @param {AudioNode} output Where the sound goes.
 * @param {{note: number, start: number, length: number}} event Note to play.
 */
function playNote(audio, output, { note, start, length }) {
  const envelope = audio.createGain()
  const begin = audio.currentTime + start
  const end = begin + length + RELEASE
  envelope.gain.setValueAtTime(0, begin)
  envelope.gain.linearRampToValueAtTime(VOLUME, begin + 0.015)
  envelope.gain.exponentialRampToValueAtTime(0.0001, end)
  envelope.connect(output)
  for (const [type, harmonic] of [
    ['triangle', 1],
    ['sine', 2],
  ]) {
    const oscillator = audio.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = getFrequency(note) * harmonic
    oscillator.connect(envelope)
    oscillator.start(begin)
    oscillator.stop(end)
  }
}

/**
 * Prepares the music of a film from its beginning.
 * @param {string} name Name of the tune.
 * @param {number} duration Length of the film, in seconds.
 * @param {number} loudness Volume, from 0 to 1.
 * @returns {{audio: AudioContext, volume: GainNode}} Context to suspend or close, and volume control.
 */
export function startMusic(name, duration, loudness) {
  const audio = new AudioContext()
  const volume = audio.createGain()
  volume.gain.value = loudness
  volume.connect(audio.destination)
  for (const event of scheduleMelody(name, duration)) playNote(audio, volume, event)
  return { audio, volume }
}
