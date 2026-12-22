// CURB-65, Lim et al., Thorax 2003;58:377 (mortalidad a 30 días por puntaje: 0 0,7%, 1 3,2%,
// 2 3%, 3 17%, 4 41,5%, 5 57%). Conducta: BTS 2009 y NICE NG250.
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 3) return { severity: 'red', label: 'Neumonía grave', detail: `Mortalidad >15%. Internación; evaluar UCI${score >= 4 ? ' (con 4–5, siempre)' : ''} con los criterios ATS/IDSA.` };
  if (score === 2) return { severity: 'amber', label: 'Neumonía moderada', detail: 'Mortalidad ~9%. Internación breve u observación, o ambulatorio supervisado.' };
  return { severity: 'green', label: 'Neumonía leve', detail: 'Mortalidad <3%. Tratamiento ambulatorio posible.' };
}
