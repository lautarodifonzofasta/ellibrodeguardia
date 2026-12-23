/**
 * Gestational age by last menstrual period (FUM) — ported from
 * legacy-index.html's calcEG() (line ~6212). Embedded inside the ginecoobs
 * module content (not a standalone calculator view), so this is wired up by
 * js/legacy-bridge.js.
 *
 * Both dates are reduced to calendar days before subtracting. The legacy code
 * parsed the FUM as UTC midnight and compared it with the local clock, so in
 * Argentina (UTC−3) the result gained a day every evening after 21:00.
 * Also gives the due date (FUM + 280 days, Naegele, ACOG CO 700) and, from 42+0
 * weeks, "postérmino" instead of the old "Fecha inválida" (up to 45+0; later
 * is taken as a typing error). Impossible dates (30/02) are rejected instead
 * of rolling over to the next month.
 * @param {string} fumDateStr - an <input type="date"> value (YYYY-MM-DD)
 * @param {Date} [now] - injectable for testing; its local calendar date is "today"
 * @returns {{ weeks: number, days: number, trimester: string, half: string, dueDate: string, postTerm: boolean } | { error: string }}
 */
export const MAX_DAYS = 315; // 45+0 weeks
const DAY = 1000 * 60 * 60 * 24;
const pad = n => String(n).padStart(2, '0');

export function compute(fumDateStr, now = new Date()) {
  if (!fumDateStr) return { error: 'Ingresá la FUM' };
  const [y, m, d] = fumDateStr.split('-').map(Number);
  const fumDay = Date.UTC(y, m - 1, d);
  const check = new Date(fumDay);
  if (Number.isNaN(fumDay) || check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return { error: 'Fecha inválida' };
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((today - fumDay) / DAY);
  if (diffDays < 0) return { error: 'La FUM no puede ser posterior a hoy' };
  if (diffDays > MAX_DAYS) return { error: 'Fecha inválida (más de 45 semanas)' };
  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  const postTerm = weeks >= 42;
  const trimester = weeks < 14 ? '1er trimestre' : weeks < 28 ? '2do trimestre' : '3er trimestre';
  const half = weeks < 20 ? '→ Primera mitad del embarazo' : '→ Segunda mitad del embarazo';
  const due = new Date(fumDay + 280 * DAY);
  const dueDate = `${pad(due.getUTCDate())}/${pad(due.getUTCMonth() + 1)}/${due.getUTCFullYear()}`;
  return { weeks, days, trimester, half, dueDate, postTerm };
}
