// Blood gas reading for the COPD exacerbation: is there respiratory acidosis
// (the NIV indication: PaCO₂ >45 and pH ≤7,35, as in epoc.html), is the
// hypercapnia acute or chronic, and is there hypoxaemia. Expected bicarbonate
// for a given PaCO₂:
//   acute   24 + 0.1  × (PaCO₂ − 40)
//   chronic 24 + 0.35 × (PaCO₂ − 40)
// A measured bicarbonate more than 3 mEq/L above the acute value means there
// was chronic retention before this episode; more than 3 below it means a
// metabolic acidosis on top.
// Acidosis without hypercapnia (pH <7,35, PaCO₂ ≤45) is metabolic. With no
// measured bicarbonate it is estimated with Henderson–Hasselbalch,
// 0.03 × PaCO₂ × 10^(pH − 6.1), and Winter's formula gives the PaCO₂ expected
// from respiratory compensation, 1.5 × HCO₃ + 8 (±2). A PaCO₂ above that range
// means an associated respiratory acidosis (the patient is tiring), below it an
// associated respiratory alkalosis.
// Audit 22/12: with no measured bicarbonate the hypercapnic branch estimates it
// too; a bicarbonate above even the chronic value flags a metabolic alkalosis;
// metabolic alkalosis is checked against PaCO₂ 0,7 × HCO₃ + 21 (±2); a normal
// pH with low PaCO₂ and low HCO₃ is a possible mixed disorder, not "normal";
// PaO₂ <60 never stays green; and a measured HCO₃ more than 5 mEq/L away from
// Henderson–Hasselbalch is flagged as a probable typing error or venous sample.

const NIV = 'VNI indicada (PaCO₂ >45 y pH ≤7,35) si persiste pese al tratamiento médico y al O₂ controlado. Repetir gases en 1–2 h. No VNI con vómitos, vía aérea sin proteger, trauma de cara, obstrucción alta o neumotórax sin drenar.';
const hh = (ph, pco2) => 0.03 * pco2 * 10 ** (ph - 6.1);
const fmt = n => n.toFixed(0);

/**
 * @param {{ph?: number, pco2?: number, hco3?: number, po2?: number}} v pH, PaCO₂ and PaO₂ in mmHg, HCO₃ in mEq/L
 * @returns {{severity: string, label: string, lines: string[], kind: string} | null}
 */
export function compute({ ph, pco2, hco3, po2 }) {
  if (!(ph >= 6.5 && ph <= 8) || !(pco2 >= 10 && pco2 <= 150)) return null;
  if (!(hco3 > 0)) hco3 = undefined;
  const lines = [];
  const measured = hco3 !== undefined;
  const bicarb = measured ? hco3 : hh(ph, pco2);
  const est = measured ? '' : ' (estimado)';
  let severity;
  let label;
  let kind;

  if (ph <= 7.35 && pco2 > 45) {
    severity = 'red';
    if (ph < 7.25) {
      kind = 'resp-acidosis-severe';
      label = 'Acidosis respiratoria grave';
      lines.push('pH <7,25: VNI con umbral bajo para intubar, en UCI. Si empeora o no mejora en 1–2 h, intubar.');
    } else {
      kind = 'resp-acidosis';
      label = 'Acidosis respiratoria';
      lines.push(NIV);
    }
    const acute = 24 + 0.1 * (pco2 - 40);
    const chronic = 24 + 0.35 * (pco2 - 40);
    const shown = measured ? `HCO₃ ${hco3} mEq/L` : `HCO₃ estimado ${fmt(bicarb)} mEq/L`;
    if (bicarb > chronic + 3) {
      lines.push(`${shown}, por encima incluso del esperado para retención crónica (${fmt(chronic)}): alcalosis metabólica asociada (diuréticos, corticoides, vómitos).`);
    } else if (bicarb > acute + 3) {
      lines.push(`${shown}, por encima del esperado para un cuadro agudo (${fmt(acute)}): retenedor crónico agudizado (esperado crónico ${fmt(chronic)}; comparar con gases previos).`);
    } else if (bicarb < acute - 3) {
      lines.push(`${shown}, por debajo del esperado para un cuadro agudo (${fmt(acute)}): acidosis metabólica asociada. Buscar lactato, cetonas, función renal.`);
    } else {
      lines.push(`${shown}, acorde a un cuadro agudo (esperado ${fmt(acute)}).`);
    }
  } else if (ph < 7.35) {
    const estimated = !measured;
    const winter = 1.5 * bicarb + 8;
    if (pco2 > winter + 2) {
      severity = 'red';
      kind = 'metabolic-acidosis-resp';
      label = 'Acidosis metabólica con compensación respiratoria insuficiente';
      lines.push(`PaCO₂ por encima de la esperada para compensar (Winter: ${winter.toFixed(0)} ± 2${estimated ? ', HCO₃ estimado' : ''}): hay una acidosis respiratoria asociada. Vigilar el agotamiento.`);
      lines.push('Buscar la causa metabólica: lactato, cetonas, función renal, tóxicos.');
    } else {
      severity = 'amber';
      kind = 'metabolic-acidosis';
      label = 'Acidosis metabólica';
      if (pco2 < winter - 2) lines.push(`PaCO₂ por debajo de la esperada (Winter: ${winter.toFixed(0)} ± 2${estimated ? ', HCO₃ estimado' : ''}): alcalosis respiratoria asociada (sepsis, salicilatos).`);
      lines.push('Buscar la causa: lactato, cetonas, función renal, tóxicos.');
    }
  } else if (pco2 > 45 && ph <= 7.45) {
    severity = 'amber';
    kind = 'compensated-hypercapnia';
    label = 'Hipercapnia compensada';
    lines.push('Retención crónica sin acidosis: los gases no indican VNI. Oxígeno controlado (SpO₂ 88–92%) y repetir gases a los 30–60 min.');
    const chronic = 24 + 0.35 * (pco2 - 40);
    if (bicarb > chronic + 3) lines.push(`HCO₃${est} ${fmt(bicarb)} mEq/L, por encima del esperado para retención crónica (${fmt(chronic)}): alcalosis metabólica asociada.`);
  } else if (ph > 7.45) {
    severity = 'neutral';
    kind = pco2 < 35 ? 'resp-alkalosis' : 'metabolic-alkalosis';
    label = pco2 < 35 ? 'Alcalosis respiratoria' : 'Alcalosis metabólica';
    lines.push(pco2 < 35
      ? 'Hiperventilación: pensar en TEP, sepsis, dolor o ansiedad.'
      : 'Buscar vómitos, diuréticos o hipokalemia.');
    if (pco2 >= 35) {
      const expected = 0.7 * bicarb + 21;
      if (pco2 > expected + 2) lines.push(`PaCO₂ por encima de la esperada para compensar (${fmt(expected)} ± 2${measured ? '' : ', HCO₃ estimado'}): retención asociada.`);
    }
  } else if (pco2 < 35 && bicarb < 22) {
    severity = 'amber';
    // pH on the acid side with the PaCO₂ that Winter predicts: a compensated
    // metabolic acidosis, not a mixed disorder.
    const winter = 1.5 * bicarb + 8;
    if (ph < 7.4 && Math.abs(pco2 - winter) <= 2) {
      kind = 'compensated-metabolic-acidosis';
      label = 'Acidosis metabólica compensada';
      lines.push(`HCO₃${est} ${fmt(bicarb)} mEq/L con la PaCO₂ esperada (Winter: ${winter.toFixed(0)} ± 2). El pH normal no la descarta: pedir siempre lactato, cetonas, función renal y anión GAP.`);
      return finish();
    }
    kind = 'mixed';
    label = 'pH normal con PaCO₂ baja';
    lines.push(`HCO₃${est} ${fmt(bicarb)} mEq/L: alcalosis respiratoria crónica compensada (embarazo, hepatopatía) o trastorno mixto (acidosis metabólica + alcalosis respiratoria, como en sepsis o salicilatos). Con clínica de sepsis: lactato y anión GAP.`);
  } else {
    severity = 'green';
    kind = 'normal';
    label = 'Sin acidosis ni hipercapnia';
    lines.push('Los gases no indican VNI por acidosis. Seguir por clínica.');
  }
  return finish();

  function finish() {
  if (po2 !== undefined && !(po2 > 0 && po2 <= 700)) {
    lines.push('PaO₂ fuera de rango: revisá el valor.');
  } else if (po2 !== undefined && po2 < 60) {
    lines.push(`PaO₂ ${po2} mmHg: hipoxemia. Titular oxígeno para SpO₂ 88–92%; si persiste pese al oxígeno, evaluar soporte ventilatorio.`);
    if (severity === 'green' || severity === 'neutral') severity = 'amber';
  }
  if (measured && Math.abs(hco3 - hh(ph, pco2)) > 5) {
    lines.push(`El HCO₃ cargado no coincide con el pH y la PaCO₂ (calculado: ${fmt(hh(ph, pco2))}). Revisá los valores, o si el HCO₃ es de otra muestra (química).`);
  }
  return { severity, label, lines, kind };
  }
}
