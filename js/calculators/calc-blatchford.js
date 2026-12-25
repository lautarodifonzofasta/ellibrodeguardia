// Glasgow-Blatchford: 0–1 → discharge with outpatient endoscopy if there is no
// serious comorbidity (ACG 2021 rec. 1, ESGE 2021 pre-endoscopy rec. 4; NICE
// CG141 only at 0), 2 or more → admit. Neither guideline defines a high-risk
// band, so ≥7 only changes the colour, it is not a published cutoff. Only
// shown once urea, Hb and SBP are answered (requireAll).

/** @param {number} score @returns {{severity: 'red'|'amber'|'green', label: string, detail: string}} */
export function interpret(score) {
  if (score <= 1) return { severity: 'green', label: 'Score 0–1 — muy bajo riesgo', detail: 'Lo que no marcaste en «Otros marcadores» cuenta como ausente: confirmá FC, melena, síncope, hepatopatía e insuficiencia cardíaca. Alta con endoscopía ambulatoria si no hay comorbilidad grave y puede volver a control (ESGE, ACG). NICE la considera solo con score 0.' };
  if (score <= 6) return { severity: 'amber', label: 'Internar', detail: 'Internación y endoscopía dentro de las 24 h. IBP IV antes de la endoscopía: considerar, sin demorarla. Con cirrosis o sospecha de várices: terlipresina, octreótida o somatostatina y ceftriaxona 1 g IV desde el ingreso, y endoscopía dentro de las 12 h.' };
  return { severity: 'red', label: 'Internar · score alto', detail: 'Internación y endoscopía dentro de las 24 h; antes si sigue inestable pese a la reanimación. El corte de 7 es orientativo, no de las guías. Con cirrosis o sospecha de várices: terlipresina, octreótida o somatostatina y ceftriaxona 1 g IV desde el ingreso, y endoscopía dentro de las 12 h.' };
}
