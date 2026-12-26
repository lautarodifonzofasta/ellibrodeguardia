// AIR (Appendicitis Inflammatory Response), Andersson y Andersson, World J Surg 2008;32:1843.
// Bandas: 0–4 bajo, 5–8 intermedio, 9–12 alto. Conducta: Andersson 2008/2021 y WSES 2020
// (Di Saverio, World J Emerg Surg 2020;15:27, rec. 1.2.1, 1.8 y 1.9).
const LOW = 'Alta con pautas si el estado general está conservado y puede volver a control dentro de las 24 h; si no puede volver, observación. En embarazadas, ancianos o inmunosuprimidos los puntajes rinden peor: imagen. Mujer en edad fértil: β-hCG antes del alta; un puntaje bajo no descarta embarazo ectópico ni torsión de ovario.';
const MID = 'Imagen: ecografía y, si no define, TC. Sin imagen: observación internado, con examen y nuevo puntaje cada 4–6 h.';
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 9) return { severity: 'red', label: 'Riesgo alto', detail: 'Evaluación por cirugía ya. Menor de 40 años con AIR 9–12 y Alvarado 9–10 (y AAS ≥16): se puede evitar la TC antes de la laparoscopía (WSES 2020, sugerencia débil). Mayor de 40: imagen antes de operar.' };
  if (score >= 5) return { severity: 'amber', label: 'Riesgo intermedio', detail: MID };
  if (score === 4) return { severity: 'green', label: 'Riesgo bajo', detail: `${LOW} Con 4 puntos, la validación de 2021 del mismo autor ya lo considera intermedio.` };
  return { severity: 'green', label: 'Riesgo bajo', detail: LOW };
}
