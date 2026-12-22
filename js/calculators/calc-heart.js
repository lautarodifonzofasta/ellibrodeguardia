/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 7) return { severity: 'red', label: 'Alto riesgo', detail: 'MACE 50–65%. Internación + cardiología urgente.' };
  if (score >= 4) return { severity: 'amber', label: 'Riesgo moderado', detail: 'MACE 12–17%. Observación o internación + estudio.' };
  return { severity: 'green', label: 'Bajo riesgo', detail: 'MACE <2%. Alta con seguimiento si las troponinas seriadas son negativas (0 y 3 h, o algoritmo 0/1 h con alta sensibilidad) y no hay otra causa grave.' };
}
