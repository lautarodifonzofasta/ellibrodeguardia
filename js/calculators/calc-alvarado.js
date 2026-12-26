// Alvarado, Ann Emerg Med 1986;15:557 (5–6 compatible, 7–8 probable, 9–10 muy probable).
// <5 bajo: WSES 2020 (sensibilidad 99% para excluir). Solo no confirma (WSES rec. 1.3).
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 9) return { severity: 'red', label: 'Muy probable', detail: 'Consulta a cirugía. El Alvarado solo no confirma. Se puede evitar la TC solo si es menor de 40 años y también tiene AIR 9–12 (y AAS ≥16): calculá el AIR.' };
  if (score >= 7) return { severity: 'red', label: 'Probable', detail: 'Consulta a cirugía e imagen.' };
  if (score >= 5) return { severity: 'amber', label: 'Compatible: riesgo intermedio', detail: 'Imagen: ecografía y, si no define, TC. Sin imagen: observación internado, con examen y nuevo puntaje cada 4–6 h.' };
  return { severity: 'green', label: 'Riesgo bajo', detail: 'Alta con pautas si el estado general está conservado y puede volver a control dentro de las 24 h; si no puede volver, observación. En embarazadas, ancianos o inmunosuprimidos los puntajes rinden peor: imagen. Mujer en edad fértil: β-hCG antes del alta; un puntaje bajo no descarta embarazo ectópico ni torsión de ovario.' };
}
