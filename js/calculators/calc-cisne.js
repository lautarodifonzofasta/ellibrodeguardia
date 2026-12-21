// CISNE, Carmona-Bayonas et al., J Clin Oncol 2015;33:465. Clases: 0 bajo, 1–2 intermedio, ≥3 alto.
// Complicaciones graves (entrenamiento / validación): 1,1% / 1,1% · 6,1% / 6,2% · 32,5% / 36%.
// Conducta: ASCO/IDSA 2018 (Taplitz, J Clin Oncol 2018;36:1443) y SEOM 2018 (Clin Transl Oncol 2019;21:75).
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 3) return { severity: 'red', label: 'Riesgo alto', detail: 'Complicaciones graves ~33–36%. Internar aunque el MASCC sea ≥21 (ASCO/IDSA 2018).' };
  if (score === 2) return { severity: 'amber', label: 'Riesgo intermedio', detail: 'Complicaciones ~6%. Con MASCC ≥21 puede manejarse ambulatorio (ASCO/IDSA), pero con otros factores de riesgo clínicos o microbiológicos no dar el alta hasta confirmar estabilidad y hemocultivos negativos (SEOM 2018).' };
  if (score === 1) return { severity: 'amber', label: 'Riesgo intermedio', detail: 'Complicaciones ~6%. Con MASCC ≥21 y sin criterios clínicos de alto riesgo: candidato a manejo ambulatorio con seguimiento estrecho.' };
  return { severity: 'green', label: 'Riesgo bajo', detail: 'Complicaciones ~1%. Con MASCC ≥21 y sin criterios clínicos de alto riesgo: candidato a manejo ambulatorio.' };
}
