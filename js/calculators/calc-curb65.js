// CURB-65, Lim et al., Thorax 2003;58:377. Mortalidad a 30 días mostrada en
// bandas: 0–1 <3%, 2 ~9%, ≥3 >15%. Conducta: BTS 2009 y NICE NG250.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 3) return { severity: 'red', label: 'Neumonía grave', detail: `Mortalidad >15%. Internación; evaluar UCI${score >= 4 ? ' (con 4–5, siempre)' : ''} con los criterios ATS/IDSA.` };
  if (score === 2) return { severity: 'amber', label: 'Neumonía moderada', detail: 'Mortalidad ~9%. Internación breve u observación, o ambulatorio supervisado.' };
  return { severity: 'green', label: 'Neumonía leve', detail: 'Mortalidad <3%. Tratamiento ambulatorio posible si la urea está medida, la SpO₂ es ≥92%, tolera la vía oral y no hay comorbilidad descompensada. Sin urea es CRB-65: 0 bajo riesgo, 1–2 evaluar internación.' };
}
