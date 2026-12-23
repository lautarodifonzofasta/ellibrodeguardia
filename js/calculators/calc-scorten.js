// SCORTEN, Bastuji-Garin et al., J Invest Dermatol 2000;115:149: mortalidad observada en la
// cohorte de derivación por puntaje (0–1 3,2%, 2 12,1%, 3 35,3%, 4 58,3%, ≥5 90%).
// El nivel de cuidado lo define el despegamiento, no el puntaje (BAD 2016, Creamer et al.).
const MORT = ['3,2%', '3,2%', '12,1%', '35,3%', '58,3%'];
const CARE = 'Despegamiento >10%: unidad de quemados o UCI sin demora (BAD 2016). El SCORTEN estima el pronóstico; volver a calcular al día 3.';
/** @param {number} score @returns {{severity: 'red'|'amber', label: string, detail: string}} */
export function interpret(score) {
  const label = `Mortalidad ${score >= 5 ? '90%' : MORT[score]}`;
  return { severity: score >= 3 ? 'red' : 'amber', label, detail: CARE };
}
