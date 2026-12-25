// MASCC, Klastersky et al., J Clin Oncol 2000;18:3038. Máximo 26; ≥21 bajo riesgo.
// Conducta: ASCO/IDSA 2018 (Taplitz, J Clin Oncol 2018;36:1443), figura 1.
// Hipotensión o síntomas graves no son manejo ambulatorio aunque la suma llegue a 21.
/** @param {number} score @param {{points?: number[]}} [ctx] points in the order of the 7 groups @returns {{severity: 'red'|'green', label: string, detail: string}} */
export function interpret(score, { points = [] } = {}) {
  const [burden, pressure] = points;
  if (score >= 21 && (burden === 0 || pressure === 0)) {
    return { severity: 'red', label: 'No es bajo riesgo', detail: `${pressure === 0 ? 'Marcaste PAS ≤90' : 'Marcaste síntomas graves'}: internar y antibiótico IV ya, aunque el puntaje dé 21 o más. Es sepsis hasta demostrar lo contrario.` };
  }
  if (score >= 21) return { severity: 'green', label: 'Bajo riesgo', detail: 'Sin ningún criterio clínico de alto riesgo: candidato a manejo ambulatorio tras observar ≥4 h. En tumor sólido, calcular también el CISNE. En neoplasia hematológica el MASCC rinde peor: no en leucemia aguda en inducción ni TCPH, y en el resto solo con acuerdo de oncohematología.' };
  return { severity: 'red', label: 'Alto riesgo', detail: 'Internación y antibiótico IV.' };
}
