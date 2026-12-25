// CHA₂DS₂-VA, guía ESC 2024 de fibrilación auricular (Van Gelder et al., Eur Heart J 2024;45(36):3314,
// doi:10.1093/eurheartj/ehae176), tabla 10: ≥2 anticoagulación recomendada (I), 1 considerar (IIa).
// Para 0 la guía no da recomendación de anticoagular.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 2) return { severity: 'red', label: 'Anticoagulación recomendada', detail: 'Anticoagulación oral; preferir un anticoagulante directo (NACO) sobre la warfarina, salvo prótesis mecánica o estenosis mitral moderada-grave.' };
  if (score === 1) return { severity: 'amber', label: 'Considerar anticoagulación', detail: 'Decisión individual compartida con el paciente. Corregir los factores de sangrado modificables; un score de sangrado no se usa para negar la anticoagulación.' };
  return { severity: 'green', label: 'Riesgo bajo', detail: 'Solo si no tiene ninguno de los antecedentes de arriba: el puntaje no indica anticoagular. Reevaluar el riesgo periódicamente. La aspirina no reemplaza a la anticoagulación. No vale para la cardioversión. Inestable: se cardiovierte ya y se anticoagula en el momento. Estable, con FA de más de 24 h o de inicio incierto: 3 semanas de anticoagulación antes, o eco transesofágico. En los dos casos, seguir anticoagulado al menos 4 semanas después, aunque el puntaje sea 0.' };
}
