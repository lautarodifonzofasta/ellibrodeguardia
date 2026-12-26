// sPESI, Jiménez et al., Arch Intern Med 2010;170:1383: 0 bajo riesgo (mortalidad a 30 días 1,0%),
// ≥1 riesgo no bajo (10,9%). Conducta: ESC 2019 (Konstantinides, Eur Heart J 2020;41:543), tabla 8.
/** @param {number} score @returns {{severity: 'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score >= 1) return { severity: 'amber', label: 'Riesgo intermedio', detail: 'Mortalidad a 30 días ~11%. Internar; evaluar VD (eco o TC) y troponina para definir riesgo intermedio-alto o intermedio-bajo.' };
  return { severity: 'green', label: 'Bajo riesgo', detail: 'Mortalidad a 30 días ~1%. Sin disfunción del VD y con troponina normal: candidato a alta precoz solo si tampoco necesita oxígeno ni tiene riesgo de sangrado, falla renal, otra enfermedad grave o dolor sin controlar, y con la anticoagulación y el control en una semana asegurados.' };
}
