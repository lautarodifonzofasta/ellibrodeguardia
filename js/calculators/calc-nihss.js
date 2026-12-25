// NIHSS (NINDS scale). content/calculators/calc-nihss.json holds the 15 items
// (1a … 11) and sets "requireAll", so interpret() only runs once every item is
// answered. The engine passes the codes of the items scored UN (untestable),
// which add 0. Coma (1a = 3) fixes 1b, 1c, 7, 8 and 9 in the JSON ("forces").
// Severity bands: 0 · 1–4 · 5–15 · 16–20 · ≥21. The clinical lines repeat what
// the ACV module says (disabling deficit, ACV menor = NIHSS ≤3, ≥6, >25).

/** @typedef {{severity: 'red'|'amber'|'green', label: string, detail: string, detailHtml: string}} Interpretation */

const ACV_LINK = '<a class="xref" href="#acv" onclick="navId(\'acv\');return false">módulo ACV</a>';
const CT_FIRST = 'La escala no distingue isquemia de hemorragia: glucemia y TC antes de trombolizar o antiagregar.';
const LYSIS = 'Trombólisis si el déficit es discapacitante y está en ventana, cualquiera sea el puntaje.';
const LOW = 'Un NIHSS bajo no descarta un ACV grave: la escala no evalúa la marcha y subestima la circulación posterior.';
const DAPT = `ACV isquémico menor (NIHSS ≤3, sin hemorragia en la TC) no cardioembólico, sin trombólisis: AAS + clopidogrel, empezando dentro de las 24 h, por 21 días (ver ${ACV_LINK}).`;
const REPERFUSION = `Reperfusión: ver criterios y ventanas en el ${ACV_LINK}.`;
const LVO = '<strong>≥6:</strong> pensar oclusión de gran vaso → angio-TC y evaluar trombectomía.';
const BLEED = '<strong>&gt;25:</strong> más riesgo de transformación hemorrágica; entre 3 y 4,5 h el beneficio de la trombólisis es incierto. No contraindica por sí solo dentro de las 3 h.';
const LVO_LOW = 'Con menos de 6 la oclusión de gran vaso es menos probable, pero no se descarta: si hay afasia, negligencia o déficit cortical, angio-TC igual.';

const plain = lines => lines.join(' ').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');

/**
 * @param {number} score 0–42
 * @param {{untestable?: string[]}} [context] codes of the items scored UN
 * @returns {Interpretation}
 */
export function interpret(score, { untestable = [] } = {}) {
  let severity;
  let label;
  const lines = [CT_FIRST];
  if (score === 0) {
    severity = 'green';
    label = 'Sin déficit en la escala';
    lines.push(LOW, LYSIS, `AIT de alto riesgo o ACV isquémico menor no cardioembólico: AAS + clopidogrel dentro de las 24 h, por 21 días (ver ${ACV_LINK}).`);
  } else if (score <= 4) {
    severity = 'amber';
    label = 'ACV leve (1–4)';
    lines.push(LYSIS);
    if (score <= 3) lines.push(DAPT);
    lines.push(LOW);
  } else {
    severity = 'red';
    label = score <= 15 ? 'ACV moderado' : score <= 20 ? 'ACV moderado a grave' : 'ACV grave';
    lines.push(REPERFUSION);
    lines.push(score >= 6 ? LVO : LVO_LOW);
    if (score > 25) lines.push(BLEED);
  }
  if (untestable.length) {
    lines.push(`No evaluable (UN): ${untestable.join(', ')}. Suma 0; dejar asentado el motivo.`);
  }
  return { severity, label, detail: plain(lines), detailHtml: lines.join('<br>') };
}
