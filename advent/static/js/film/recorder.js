/* Recording of a film into a video file, entirely in the browser. */

const FRAMES_PER_SECOND = 30
const VIDEO_BITS_PER_SECOND = 4_000_000
const FORMATS = [
  { type: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
  { type: 'video/webm;codecs=vp9,opus', extension: 'webm' },
  { type: 'video/webm', extension: 'webm' },
]

/**
 * Finds a video format this browser can write.
 * @returns {{type: string, extension: string} | undefined} Format, or undefined when recording is impossible.
 */
export function findVideoFormat() {
  if (!('MediaRecorder' in window) || !HTMLCanvasElement.prototype.captureStream) return undefined
  return FORMATS.find(({ type }) => MediaRecorder.isTypeSupported(type))
}

/**
 * Starts recording the canvas and its music.
 * @param {HTMLCanvasElement} canvas Canvas on which the film is drawn.
 * @param {{audio: AudioContext, volume: GainNode}} music Music of the film.
 * @returns {() => Promise<Blob>} Function that stops the recording and gives the video.
 */
export function startRecording(canvas, { audio, volume }) {
  const sound = audio.createMediaStreamDestination()
  volume.connect(sound)
  const stream = new MediaStream([
    ...canvas.captureStream(FRAMES_PER_SECOND).getVideoTracks(),
    ...sound.stream.getAudioTracks(),
  ])
  const { type } = findVideoFormat()
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: VIDEO_BITS_PER_SECOND })
  const chunks = []
  recorder.addEventListener('dataavailable', (event) => chunks.push(event.data))
  recorder.start()
  return () =>
    new Promise((resolve) => {
      recorder.addEventListener('stop', () => resolve(new Blob(chunks, { type })), { once: true })
      recorder.stop()
    })
}
