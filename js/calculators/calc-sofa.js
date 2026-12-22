// No mortality percentages: the ones shown before overstated the published
// figures, and a single SOFA value is not a prognosis. Sepsis-3 (Singer 2016)
// defines organ dysfunction as an acute rise of ≥2 over baseline (baseline 0
// when unknown), so 2 is never shown as reassuring. The 7 and 11 bands are not
// from Vincent or Sepsis-3: they only change the wording, and say so.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  const base = 'Con infección, un aumento agudo ≥2 sobre el basal define sepsis (basal desconocido: se asume 0).';
  if (score >= 11) return { severity: 'red', label: 'Disfunción multiorgánica', detail: `${base} Evaluar UCI. Cortes de gravedad orientativos.` };
  if (score >= 7) return { severity: 'red', label: 'Disfunción orgánica grave', detail: `${base} Evaluar UCI. Cortes de gravedad orientativos.` };
  if (score >= 2) return { severity: 'amber', label: 'Disfunción orgánica (SOFA ≥2)', detail: `${base} Monitoreo estricto; con hepatopatía o IRC previas, comparar con su basal.` };
  return { severity: 'green', label: 'SOFA 0–1', detail: 'Sin disfunción orgánica, si el basal era 0. Repetir si empeora.' };
}
