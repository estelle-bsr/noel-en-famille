/* Parents' code, and recovery code that removes it when it is forgotten. */

const RECOVERY_CODE_LENGTH = 8
// 32 symbols, without I, O, 0 and 1, which are easily confused on paper.
const RECOVERY_SYMBOLS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export const RECOVERY_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/

/**
 * Draws a recovery code.
 * @returns {string} Eight letters and digits.
 */
export function createRecoveryCode() {
  const draws = crypto.getRandomValues(new Uint8Array(RECOVERY_CODE_LENGTH))
  return Array.from(draws, (draw) => RECOVERY_SYMBOLS[draw % RECOVERY_SYMBOLS.length]).join('')
}

/**
 * Writes a recovery code in two groups, easier to copy.
 * @param {string} code Recovery code.
 * @returns {string} Text such as "ABCD-EF23".
 */
export function formatRecoveryCode(code) {
  return `${code.slice(0, 4)}-${code.slice(4)}`
}

/**
 * Compares a typed recovery code with the real one, ignoring capitals, spaces and dashes.
 * @param {string} typedCode What the parent typed.
 * @param {string} recoveryCode Real code, empty when there is none.
 * @returns {boolean} True when the codes match.
 */
export function isRecoveryCode(typedCode, recoveryCode) {
  return recoveryCode !== '' && typedCode.replaceAll(/[\s-]/g, '').toUpperCase() === recoveryCode
}

/**
 * Changes the parents' code. A new code always comes with a new recovery code.
 * @param {{parentCode: string, recoveryCode: string}} settings Current settings.
 * @param {string} parentCode New code, empty to remove it.
 * @returns {object} New settings.
 */
export function changeParentCode(settings, parentCode) {
  if (!parentCode) return { ...settings, parentCode: '', recoveryCode: '' }
  if (parentCode === settings.parentCode && settings.recoveryCode) return settings
  return { ...settings, parentCode, recoveryCode: createRecoveryCode() }
}
