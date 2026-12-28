/* Regular reminder to download a backup, on the calendar and family pages. */

import { DAYS_AFTER_POSTPONING, isBackupDue, planReminder } from './core/backup.js'
import { createButton, createElement, getElement, showNotice } from './page.js'
import { isDemo, saveState } from './storage.js'

/**
 * Displays the reminder when it is due.
 * @param {object} state Data of the family.
 */
export function remindBackup(state) {
  if (isDemo() || !isBackupDue(state, new Date())) return
  const link = createElement('a', { href: 'famille.html#backup', className: 'button small' }, 'Sauvegarder')
  link.addEventListener('click', () => (getElement('notice').hidden = true))
  const postpone = createButton('Plus tard', 'small', async () => {
    getElement('notice').hidden = true
    state.settings.nextReminder = planReminder(new Date(), DAYS_AFTER_POSTPONING)
    // A failure has no consequence: the reminder simply comes back at the next visit.
    await saveState(state).catch(() => {})
  })
  showNotice('Parents : pensez à télécharger une sauvegarde de vos données.', link, postpone)
}
