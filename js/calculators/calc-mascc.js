// MASCC, Klastersky et al., J Clin Oncol 2000;18:3038. Máximo 26; ≥21 bajo riesgo.
// Conducta: ASCO/IDSA 2018 (Taplitz, J Clin Oncol 2018;36:1443), figura 1.
/** @param {number} score @returns {{severity: 'red'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 21) return { severity: 'green', label: 'Bajo riesgo', detail: 'En tumor sólido sin ningún criterio clínico de alto riesgo: candidato a manejo ambulatorio tras observar ≥4 h; calcular también el CISNE. En neoplasias hematológicas el MASCC rinde peor: internar, como indica el módulo.' };
  return { severity: 'red', label: 'Alto riesgo', detail: 'Internación y antibiótico IV.' };
}
