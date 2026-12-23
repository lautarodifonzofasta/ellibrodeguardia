// CURB-65, Lim et al., Thorax 2003;58:377. Mortalidad a 30 días mostrada en
// bandas: 0–1 <3%, 2 ~9%, ≥3 >15%. Conducta: BTS 2009 y NICE NG250.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score, ctx = {}) {
  // Urea not measured: CRB-65 (BTS 2009): 0 low, 1–2 assess admission, 3–4 high.
  if ((ctx.untestable || []).length) {
    const shown = { scoreText: `CRB-65: ${score} / 4` };
    if (score >= 3) return { ...shown, severity: 'red', label: 'CRB-65 alto (sin urea)', detail: 'Internación urgente; evaluar UCI con los criterios ATS/IDSA.' };
    if (score >= 1) return { ...shown, severity: 'amber', label: 'CRB-65 intermedio (sin urea)', detail: 'Evaluar la internación; pedir la urea para calcular el CURB-65.' };
    return { ...shown, severity: 'green', label: 'CRB-65 bajo (sin urea)', detail: 'Tratamiento ambulatorio posible si la SpO₂ es ≥92%, tolera la vía oral y no hay comorbilidad descompensada.' };
  }
  if (score >= 3) return { severity: 'red', label: 'Neumonía grave', detail: `Mortalidad >15%. Internación; evaluar UCI${score >= 4 ? ' (con 4–5, siempre)' : ''} con los criterios ATS/IDSA.` };
  if (score === 2) return { severity: 'amber', label: 'Neumonía moderada', detail: 'Mortalidad ~9%. Internación breve u observación, o ambulatorio supervisado.' };
  return { severity: 'green', label: 'Neumonía leve', detail: 'Mortalidad <3%. Tratamiento ambulatorio posible si la SpO₂ es ≥92%, tolera la vía oral y no hay comorbilidad descompensada.' };
}
