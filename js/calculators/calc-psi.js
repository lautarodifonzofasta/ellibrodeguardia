// PSI / PORT (Pneumonia Severity Index), Fine et al., N Engl J Med 1997;336:243.
// Paso 1: clase I sin puntaje (≤50 años, ninguna de las 5 comorbilidades ni de
// los 5 hallazgos del examen). Si no, puntaje: edad (mujer: edad − 10) + ítems.
// II ≤70 · III 71–90 · IV 91–130 · V >130. Mortalidad: rango de las tres cohortes de la tabla 3.
// Por convención, un laboratorio no pedido se toma como normal.

export const POINTS = {
  'psi-geriatrico': 10,
  'psi-neoplasia': 30, 'psi-hepato': 20, 'psi-ic': 10, 'psi-acv': 10, 'psi-renal': 10,
  'psi-sensorio': 20, 'psi-fr': 20, 'psi-pas': 20, 'psi-temp': 15, 'psi-fc': 10,
  'psi-ph': 30, 'psi-bun': 20, 'psi-na': 20, 'psi-glu': 10, 'psi-hto': 10, 'psi-o2': 10, 'psi-derrame': 10,
};
const STEP1 = ['psi-neoplasia', 'psi-hepato', 'psi-ic', 'psi-acv', 'psi-renal',
  'psi-sensorio', 'psi-fr', 'psi-pas', 'psi-temp', 'psi-fc'];

const CLASSES = [
  { max: 70, cls: 'II', severity: 'green', mort: '0,6–0,7%', conduct: 'Tratamiento ambulatorio.' },
  { max: 90, cls: 'III', severity: 'amber', mort: '0,9–2,8%', conduct: 'Ambulatorio o internación breve / observación, según el contexto.' },
  { max: 130, cls: 'IV', severity: 'red', mort: '8,2–9,3%', conduct: 'Internación.' },
  { max: Infinity, cls: 'V', severity: 'red', mort: '27–31%', conduct: 'Internación. La UCI se decide por criterios ATS/IDSA, no por el PSI.' },
];

// Severe pneumonia signs the score underrates in the young (ATS/IDSA 2019 minor
// criteria), and results the step 1 of Fine never looks at.
const ALARM = [['psi-pas', 'PAS <90'], ['psi-sensorio', 'sensorio alterado'], ['psi-fr', 'FR ≥30']];
const LAB = ['psi-ph', 'psi-bun', 'psi-na', 'psi-glu', 'psi-hto', 'psi-derrame'];

/** @param {Record<string, any>} v */
export function compute(v) {
  const r = classify(v);
  const alarm = ALARM.filter(([id]) => v[id]).map(([, text]) => text);
  if (r && r.hold) { const { hold, ...shown } = r; return shown; }
  const low = r && (r.score === 'I' || /^Clase (II|III)$/.test(r.label));
  // Shown at once, without waiting for the confirmation: more data can only make it worse.
  if (low && alarm.length) {
    return { ...r, severity: 'red', label: `${r.label.split(' —')[0]}, pero internar`,
      lines: [r.lines[0], `${alarm.join(', ')}: criterio de neumonía grave. Internar aunque la clase sea baja (el PSI subestima a los jóvenes), lactato y buscar sepsis. Con 3 o más criterios menores ATS/IDSA, terapia intensiva.`] };
  }
  // The points already count an altered test, but it still needs an explanation
  // before sending someone home, as in class I.
  if (r && r.severity === 'green' && v['psi-revisado'] && LAB.some(id => v[id])) {
    return { ...r, severity: 'amber', lines: [r.lines[0], 'Hay estudios alterados: no dar el alta solo por el puntaje. Internar u observar hasta explicarlos.'] };
  }
  // A low class with nothing marked may only mean nothing was reviewed yet:
  // it is shown once the user confirms the review (audit 22/12). A high class
  // can only rise with more data, so it shows at once.
  if (r && !v['psi-revisado'] && (r.score === 'I' || /^Clase (II|III)$/.test(r.label))) {
    return { severity: 'neutral', score: '—', label: 'Confirmá la revisión',
      lines: [`Con lo cargado da ${r.score === 'I' ? 'clase I' : r.label.replace('Clase', 'clase')}. Para informar una clase baja, marcá al final «Revisé antecedentes, examen físico y el laboratorio disponible»: lo que no está marcado cuenta como ausente.`,
        ...(v['psi-o2'] ? ['Hipoxemia al ingreso: internar aunque la clase sea baja (Fine 1997).'] : [])] };
  }
  return r;
}

function classify(v) {
  const raw = v['psi-edad'];
  if (raw === undefined || raw < 18 || raw > 110) return null;
  const age = Math.round(raw);
  // Fine 1997 (Discusión): internar a toda clase I–III que llega con hipoxemia.
  const hypox = v['psi-o2'] ? 'Hipoxemia al ingreso: internación aunque la clase sea baja (Fine 1997).' : null;
  if (age <= 50 && STEP1.every(id => !v[id])) {
    if (LAB.some(id => v[id])) {
      return { hold: true, severity: 'amber', score: 'I', label: 'Clase I, pero con estudios alterados',
        lines: ['Es clase I por edad, antecedentes y examen: el puntaje no miró el laboratorio ni el derrame que marcaste.', hypox ?? 'No dar el alta por el puntaje: internar u observar.'] };
    }
    return { severity: hypox ? 'amber' : 'green', score: 'I', label: 'Clase I — riesgo muy bajo',
      lines: ['≤50 años, sin comorbilidades ni hallazgos de alarma: no hace falta puntaje.', `Mortalidad a 30 días 0,1–0,4%. ${hypox ?? 'Tratamiento ambulatorio.'}`] };
  }
  let score = age - (v['psi-sexo'] === 'f' ? 10 : 0);
  for (const [id, pts] of Object.entries(POINTS)) if (v[id]) score += pts;
  const c = CLASSES.find(k => score <= k.max);
  return { severity: hypox && c.severity === 'green' ? 'amber' : c.severity, score, label: `Clase ${c.cls}`,
    lines: [`Mortalidad a 30 días ${c.mort}.`, (c.cls !== 'IV' && c.cls !== 'V' && hypox) || c.conduct] };
}
