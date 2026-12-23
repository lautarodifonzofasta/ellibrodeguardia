// Reglas de Ottawa de tobillo y pie, Stiell et al., JAMA 1993;269:1127. En niños desde
// los 5 años: Dowling et al., Acad Emerg Med 2009;16:277.
// Cada opción tiene un código propio; se decodifica con context.points (lo marcado).
const KIDS = ' Entre 5 y 17 años la regla rinde bien (Dowling 2009), pero pueden pasar fracturas fisarias: ante la duda, radiografía.';
/** @param {number} score @param {{points?: number[]}} [ctx] */
export function interpret(score, ctx = {}) {
  const has = c => (ctx.points || []).includes(c);
  if (has(1002)) return { severity: 'amber', label: 'La regla no aplica en menores de 5 años', detail: 'Decidir la radiografía por la clínica.' };
  if (has(1000) || has(1001)) return { severity: 'amber', label: 'La regla no aplica', detail: 'Sin un examen confiable, o con lesión vieja o reconsulta, decidir la radiografía por la clínica.' };
  const kids = has(900) ? KIDS : '';
  const anyZone = has(501) || has(502);
  const carga = has(30);
  const tobillo = has(11) || has(12) || (carga && (has(501) || !anyZone));
  const pie = has(21) || has(22) || (carga && (has(502) || !anyZone));
  if (tobillo && pie) return { severity: 'red', label: 'Radiografía de tobillo y de pie', detail: `Tobillo: frente, perfil y mortaja. Pie: frente, perfil y oblicua.${carga && !anyZone ? ' Si marcás dónde duele, la regla pide solo esa serie.' : ''}${kids}` };
  if (tobillo) return { severity: 'red', label: 'Radiografía de tobillo', detail: `Frente, perfil y mortaja.${kids}` };
  if (pie) return { severity: 'red', label: 'Radiografía de pie', detail: `Frente, perfil y oblicua.${kids}` };
  return { severity: 'neutral', label: 'Sin criterios marcados', detail: `Si de verdad no hay ninguno, la regla dice que no hace falta radiografía.${kids}` };
}
