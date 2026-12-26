// Escala de Glasgow (Teasdale y Jennett 1974; enfoque estructurado de glasgowcomascale.org).
// Con un componente no evaluable (NT) no se informa el total. Gravedad del TEC: 13–15 leve,
// 9–12 moderado, 3–8 grave (ATLS).
/** @typedef {{severity: 'red'|'amber'|'green'|'neutral', label: string, detail: string, scoreText?: string}} Interpretation */

/** @param {number} score @param {{untestable?: string[]}} [ctx] @returns {Interpretation} */
export function interpret(score, ctx = {}) {
  const nt = ctx.untestable || [];
  if (nt.length) return { severity: 'neutral', scoreText: 'NT', label: 'Total no informable', detail: `${nt.join(' y ')} no evaluable: informar por componentes (por ejemplo, E3 VNT M5).` };
  if (score <= 8) return { severity: 'red', label: 'GCS 3–8 (en TEC: grave)', detail: 'Considerar vía aérea definitiva (ATLS). Registrar por componentes y seguir la tendencia.' };
  if (score <= 12) return { severity: 'amber', label: 'GCS 9–12 (en TEC: moderado)', detail: 'Vigilancia estrecha. Si baja 1 punto y sigue así 30 min, sobre todo en la respuesta motora, reevaluar ya; 2 puntos o más es una emergencia.' };
  if (score <= 14) return { severity: 'amber', label: 'GCS 13–14 (en TEC: leve)', detail: 'No es normal: en TEC, GCS <15 a las 2 h indica TC (ver criterios). En TEC, reevaluar cada 30 min hasta que llegue a 15.' };
  return { severity: 'green', label: 'GCS 15', detail: 'Normal. Reevaluar si cambia el contexto clínico.' };
}
