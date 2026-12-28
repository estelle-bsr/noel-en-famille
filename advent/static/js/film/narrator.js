/* Reading of the texts aloud. Only voices installed on the device are used:
   online voices would send the child's first name to a third party. */

/**
 * Finds a French voice that works without the network.
 * @returns {SpeechSynthesisVoice | undefined} Voice, if the device has one.
 */
export function findLocalVoice() {
  if (!('speechSynthesis' in window)) return undefined
  // Some browsers load the list only after this first call.
  return speechSynthesis.getVoices().find((voice) => voice.localService && voice.lang.startsWith('fr'))
}

/**
 * Runs an action when the list of voices changes: some browsers load it after the page.
 * @param {() => void} action Action to run.
 */
export function onVoicesChange(action) {
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', action)
}

/**
 * Reads a text aloud, replacing the one being read.
 * @param {string} text Text to read.
 */
export function speak(text) {
  const voice = findLocalVoice()
  if (!voice) return
  speechSynthesis.cancel()
  const speech = new SpeechSynthesisUtterance(text)
  speech.voice = voice
  speech.lang = voice.lang
  speechSynthesis.speak(speech)
}

/** Stops reading. */
export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
