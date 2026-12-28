/* When to remind parents to download a backup. */

export const DAYS_AFTER_BACKUP = 7
export const DAYS_AFTER_POSTPONING = 1

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Computes the time of the next reminder.
 * @param {Date} today Current date.
 * @param {number} days Days to wait.
 * @returns {number} Time in milliseconds.
 */
export function planReminder(today, days) {
  return today.getTime() + days * MILLISECONDS_PER_DAY
}

/**
 * Tells whether the family entered something worth keeping.
 * @param {{children: object[], gifts: object[]}} state Data of the family.
 * @returns {boolean} True when there is something to lose.
 */
export function hasData(state) {
  return state.children.length > 0 || state.gifts.length > 0
}

/**
 * Tells whether parents should be reminded to download a backup.
 * @param {object} state Data of the family.
 * @param {Date} today Current date.
 * @returns {boolean} True when the reminder is due.
 */
export function isBackupDue(state, today) {
  return hasData(state) && today.getTime() >= state.settings.nextReminder
}
