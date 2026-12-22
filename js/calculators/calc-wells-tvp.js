// Wells TVP de dos niveles (Wells et al., N Engl J Med 2003;349:1227): ≤1 improbable, ≥2 probable.
// Anticoagulación mientras se espera la eco: según la demora (NICE NG158; ACCP 2012), no por puntaje.
/** @param {number} score @returns {{severity: 'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score <= 1) return { severity: 'green', label: 'TVP improbable', detail: 'D-dímero: si es negativo descarta TVP; si es positivo, eco Doppler. Si el D-dímero demora más de 4 h, anticoagulación interina si no hay contraindicación.' };
  return { severity: 'amber', label: 'TVP probable', detail: 'Eco Doppler, idealmente dentro de las 4 h; si se demora más, anticoagulación interina si no hay contraindicación por sangrado. Si la eco es negativa: D-dímero, y si es positivo, repetir la eco a los 6–8 días.' };
}
