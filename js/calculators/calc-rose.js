// ROSE, Reed et al., J Am Coll Cardiol 2010;55:713: alto riesgo con ≥1 criterio (sensibilidad 87%,
// validación externa escasa y con peor rendimiento). Uso: ESC 2018 (Brignole, Eur Heart J 2018;39:1883), clase IIb.
/** @param {number} score @param {{untestable?: string[]}} [ctx] */
export function interpret(score, ctx = {}) {
  if (score >= 1) return { severity: 'red', label: 'Alto riesgo', detail: 'Riesgo de evento grave o muerte al mes. Monitorizar e internar o derivar a cardiología.' };
  const missing = ctx.untestable || [];
  if (missing.length) return { severity: 'neutral', label: 'ROSE incompleto', detail: `Falta el dato de ${missing.join(' y ')}: sin él, el ROSE no puede descartar.` };
  return { severity: 'amber', label: 'ROSE negativo', detail: 'No descarta (sensibilidad 87%, validación externa escasa y con peor rendimiento). Alta solo si tampoco hay rasgos de alto riesgo de la ESC y el síncope parece reflejo, situacional u ortostático, con seguimiento e indicaciones de reconsulta.' };
}
