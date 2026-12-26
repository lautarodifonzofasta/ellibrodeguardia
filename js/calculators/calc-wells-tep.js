// Wells TEP: tres niveles (Wells, Ann Intern Med 2001;135:98): <2 baja, 2–6 moderada, >6 alta.
// Dicotómico (Wells, Thromb Haemost 2000;83:416): ≤4 improbable, >4 probable.
// Conducta: ESC 2019 (Konstantinides, Eur Heart J 2020;41:543). Solo en pacientes estables.
const TWO = score => (score > 4
  ? 'Con el esquema dicotómico, TEP probable (>4): angio-TC directa. Usar un solo esquema.'
  : 'Dicotómico: TEP improbable (≤4).');
/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score > 6) return { severity: 'red', label: 'Alta probabilidad de TEP', detail: `Angio-TC pulmonar; no pedir D-dímero. Anticoagular sin esperar la imagen salvo contraindicación. ${TWO(score)}` };
  if (score >= 2) return { severity: 'amber', label: 'Probabilidad moderada', detail: `D-dímero de alta sensibilidad: si es negativo descarta TEP, si es positivo angio-TC. Anticoagular mientras se estudia, salvo contraindicación o riesgo alto de sangrado. ${TWO(score)}` };
  return { severity: 'green', label: 'Probabilidad baja', detail: `D-dímero (con umbral ajustado por edad si >50 años): si es negativo descarta TEP; si es positivo, angio-TC, y si no se puede hacer enseguida, anticoagular mientras tanto salvo contraindicación. ${TWO(score)}` };
}
