// Burch-Wartofsky Point Scale, Burch y Wartofsky, Endocrinol Metab Clin North Am 1993;22:263.
// ≥45 altamente sugestivo, 25–44 tormenta inminente, <25 poco probable.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 45) return { severity: 'red', label: 'Altamente sugestivo de tormenta tiroidea', detail: 'UCI y tratamiento inmediato (ver tab Tratamiento).' };
  if (score >= 25) return { severity: 'amber', label: 'Sugiere tormenta inminente', detail: 'La decisión de tratamiento agresivo depende del juicio clínico (ATA 2016). Monitorizar de cerca.' };
  return { severity: 'green', label: 'Tormenta poco probable', detail: 'Buscar la causa de la tirotoxicosis.' };
}
