// McIsaac, CMAJ 1998;158:75 y CMAJ 2000;163:811 (probabilidad por puntaje). Conducta:
// IDSA 2012 (Shulman, Clin Infect Dis 2012;55:e86) y consenso SADI/SAP 2012 (Lopardo, Medicina 2012;72:484).
const PROB = { '-1': '1–2,5%', 0: '1–2,5%', 1: '5–10%', 2: '11–17%', 3: '28–35%', 4: '51–53%', 5: '51–53%' };
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  const p = PROB[Math.max(-1, Math.min(5, score))];
  if (score >= 4) return { severity: 'red', label: `Probabilidad de estreptococo ${p}`, detail: 'Test rápido o cultivo. Sin test disponible, el consenso SADI 2012 acepta tratar empírico; McIsaac lo aceptaba si consulta temprano o está comprometido. La IDSA 2012 pide confirmar, sobre todo en adultos.' };
  if (score >= 2) return { severity: 'amber', label: `Probabilidad de estreptococo ${p}`, detail: 'Test rápido o cultivo; antibiótico solo si es positivo. En niños y adolescentes, si el test rápido es negativo, confirmar con cultivo.' };
  return { severity: 'green', label: `Probabilidad de estreptococo ${p}`, detail: 'Sin test ni antibiótico.' };
}
