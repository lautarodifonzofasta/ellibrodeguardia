// McIsaac, CMAJ 1998;158:75 y CMAJ 2000;163:811 (probabilidad por puntaje). Conducta:
// SADI 2012 (Centor): 0–1 no ATB; 2–3 test y tratar positivos; 4–5 test o
// empírico; sin test, ATB solo con ≥3 criterios. IDSA 2012 (Shulman, Clin Infect Dis 2012;55:e86) y consenso SADI/SAP 2012 (Lopardo, Medicina 2012;72:484).
const PROB = { '-1': '1–2,5%', 0: '1–2,5%', 1: '5–10%', 2: '11–17%', 3: '28–35%', 4: '51–53%', 5: '51–53%' };
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  const p = PROB[Math.max(-1, Math.min(5, score))];
  if (score >= 4) return { severity: 'red', label: `Probabilidad de estreptococo ${p}`, detail: 'Test rápido y antibiótico si es positivo, o tratar empírico sin test (consenso SADI 2012). La IDSA 2012 pide test antes de tratar; en niños y adolescentes, test rápido negativo → cultivo.' };
  const pedi = 'En niños y adolescentes, si el test rápido es negativo, confirmar con cultivo.';
  if (score === 3) return { severity: 'amber', label: `Probabilidad de estreptococo ${p}`, detail: `Test rápido o cultivo; antibiótico solo si es positivo. Sin test disponible, el consenso SADI 2012 acepta tratar desde 3 criterios. ${pedi}` };
  if (score >= 2) return { severity: 'amber', label: `Probabilidad de estreptococo ${p}`, detail: `Test rápido o cultivo; antibiótico solo si es positivo. ${pedi}` };
  return { severity: 'green', label: `Probabilidad de estreptococo ${p}`, detail: 'Sin test ni antibiótico. Excepción: fiebre reumática previa, conviviente con estreptococo o signos de complicación (absceso, escarlatina, shock tóxico): testear igual (IDSA 2025).' };
}
