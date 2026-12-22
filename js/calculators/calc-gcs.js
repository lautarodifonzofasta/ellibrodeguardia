// Escala de Glasgow (Teasdale y Jennett 1974; enfoque estructurado de glasgowcomascale.org).
// Con un componente no evaluable (NT) no se informa el total. Gravedad del TEC: 13–15 leve,
// 9–12 moderado, 3–8 grave (ATLS).
/** @typedef {{severity: 'red'|'amber'|'green'|'neutral', label: string, detail: string, scoreText?: string}} Interpretation */

/** @param {number} score @param {{untestable?: string[]}} [ctx] @returns {Interpretation} */
export function interpret(score, ctx = {}) {
  const nt = ctx.untestable || [];
  if (nt.length) return { severity: 'neutral', scoreText: 'NT', label: 'Total no informable', detail: `${nt.join(' y ')} no evaluable: informar por componentes (por ejemplo, E3 VNT M5).` };
  if (score <= 8) return { severity: 'red', label: 'TEC grave (GCS 3–8)', detail: 'Considerar vía aérea definitiva (ATLS). Registrar por componentes y seguir la tendencia.' };
  if (score <= 12) return { severity: 'amber', label: 'TEC moderado (GCS 9–12)', detail: 'Vigilancia estrecha. Una caída de 2 puntos o más es una emergencia.' };
  return { severity: 'green', label: 'TEC leve o normal (GCS 13–15)', detail: 'GCS 15 es normal. Reevaluar si cambia el contexto clínico.' };
}
