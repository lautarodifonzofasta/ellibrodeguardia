// Regla de Ottawa de rodilla, Stiell et al., Ann Emerg Med 1995;26:405 (validación JAMA 1996;275:611).
// En niños desde los 5 años: Bulloch et al., Ann Emerg Med 2003;42:48.
// Cada opción tiene un código propio; se decodifica con context.points (lo marcado).
/** @param {number} score @param {{points?: number[]}} [ctx] */
export function interpret(score, ctx = {}) {
  const pts = ctx.points || [];
  const has = c => pts.includes(c);
  if (has(1002)) return { severity: 'amber', label: 'La regla no aplica en menores de 5 años', detail: 'Decidir la radiografía por la clínica.' };
  if (has(1000) || has(1001)) return { severity: 'amber', label: 'La regla no aplica', detail: 'Decidir la radiografía por la clínica.' };
  const kids = has(900) ? ' Entre 5 y 17 años la regla rinde bien (Bulloch 2003); ante la duda, radiografía.' : '';
  if (pts.some(p => p >= 1 && p <= 5)) return { severity: 'red', label: 'Radiografía de rodilla', detail: `Frente y perfil (con rayo horizontal).${kids}` };
  return { severity: 'neutral', label: 'Sin criterios marcados', detail: `Si de verdad no hay ninguno, la regla dice que no hace falta radiografía.${kids}` };
}
