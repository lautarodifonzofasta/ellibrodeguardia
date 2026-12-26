// Bajo riesgo exige además ECG sin isquemia, troponina normal y ninguna enfermedad
// coronaria conocida (vía HEART, Mahler et al., 2018).
/** @param {number} score @param {{points?: number[]}} [ctx] points in the order H, E, A, R, T @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score, { points = [] } = {}) {
  const [, ecg, , , trop] = points;
  if (score <= 3 && (ecg === 2 || trop > 0)) return { severity: 'amber', label: 'No es bajo riesgo', detail: `${ecg === 2 ? 'Hay depresión del ST' : 'La troponina está elevada'}: no dar el alta por el puntaje. Observación, troponinas seriadas y cardiología.` };
  if (score >= 7) return { severity: 'red', label: 'Alto riesgo', detail: 'MACE 50–65%. Internación + cardiología urgente.' };
  if (score >= 4 && (ecg === 2 || trop > 0)) return { severity: 'red', label: 'Síndrome coronario hasta demostrar lo contrario', detail: `${ecg === 2 ? 'Hay depresión del ST' : 'La troponina está elevada'}: internar con monitoreo, troponinas seriadas y cardiología, aunque el puntaje dé ${score}.` };
  if (score >= 4) return { severity: 'amber', label: 'Riesgo moderado', detail: 'MACE 12–17%. Observación o internación + estudio.' };
  return { severity: 'green', label: 'Bajo riesgo', detail: 'MACE <2%. Alta con seguimiento si las troponinas seriadas son negativas (0 y 3 h, o algoritmo 0/1 h con alta sensibilidad), el ECG no muestra isquemia y no hay otra causa grave. Con enfermedad coronaria conocida no es bajo riesgo: observación y cardiología.' };
}
