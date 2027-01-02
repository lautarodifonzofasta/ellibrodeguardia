/**
 * 3% saline in hyponatraemia — form calculator (FORM_CALCULATORS).
 *
 * Until the audit of 22/12 this sized a continuous 24 h infusion of 3% saline
 * to raise sodium by exactly the 24 h limit (TBW × ΔNa / 513). The guidelines
 * give 3% as 150 ml boluses checked with a sodium after each one, not as a
 * 24 h drip (Spasovski, Eur J Endocrinol 2014; Society for Endocrinology 2022):
 * severe symptoms up to 3 boluses or +5, moderately severe a single bolus,
 * and they warn that the formulas are imprecise. So this now gives:
 *  - the expected rise with each 150 ml bolus, by Adrogué–Madias:
 *      ΔNa per litre = (513 − Na) / (TBW + 1)
 *  - the 24 h limit: +10 (+8 in any 24 h with high risk of osmotic
 *    demyelination: Na ≤105, alcoholism, malnutrition, hypokalaemia, liver
 *    disease). No total volume: SfE 2022 advises against using the formula for it.
 * TBW = weight × 0.6 (man), 0.5 (woman), 0.5 (elderly man), 0.45 (elderly
 * woman), as in hipernatremia.html.
 * Only for hyponatraemia (Na 100–134); out-of-range inputs give no result.
 */
export const MAX_DELTA_24H = 10;
export const MAX_DELTA_24H_HIGH_RISK = 8;
export const BOLUS_ML = 150;

export function riseFor({ na, tbw, ml }) {
  return ((513 - na) / (tbw + 1)) * (ml / 1000);
}

/**
 * @param {{ na?: number, peso?: number, act?: string, riesgo?: boolean }} v
 * @returns {{ severity: string, score: string, label: string, lines: string[], tbw: number, perBolus: number, limit: number } | null}
 */
export function compute({ na, peso, act, riesgo }) {
  const factor = Number(act);
  if (!(na >= 100 && na <= 134) || !(peso >= 30 && peso <= 200) || ![0.6, 0.5, 0.45].includes(factor)) return null;
  const tbw = peso * factor;
  const highRisk = riesgo === true || na <= 105;
  const limit = highRisk ? MAX_DELTA_24H_HIGH_RISK : MAX_DELTA_24H;
  const perBolus = riseFor({ na, tbw, ml: BOLUS_ML });
  const r1 = perBolus.toFixed(1).replace('.', ',');
  const lines = [
    '<strong>Antes, la glucemia.</strong> Si está alta, Na corregido = Na + 2,4 por cada 100 mg/dl por encima de 100. No dar SF 3% si la hiponatremia es por hiperglucemia ni en la seudohiponatremia.',
    `<strong>Agua corporal total:</strong> ${tbw.toFixed(1).replace('.', ',')} L`,
    'Sin síntomas moderadamente graves o graves, el SF 3% no está indicado: tratar la causa (salvo hiponatremia aguda, &lt;48 h, con caída &gt;10 mEq/L: un bolo).',
    `<strong>Síntomas graves</strong> (vómitos, convulsiones, somnolencia profunda o coma): SF 3% 150 ml IV en 20 min (2 ml/kg si el peso es extremo); a los 20 min medir el Na mientras pasa el segundo bolo, sin esperar el resultado. Hasta 3 bolos o +5 mEq/L. Si mejora, cortar el 3%.`,
    `<strong>Moderadamente graves</strong> (náuseas, confusión, cefalea): un solo bolo de SF 3% 150 ml (guía europea; la británica 2022 usa el mismo esquema que en los graves); meta +5 mEq/L en 24 h.`,
    `<strong>Límite en 24 h:</strong> +${limit} mEq/L${highRisk ? ' (alto riesgo de desmielinización)' : '; después, +8 en cada 24 h siguientes'}.`,
    '⚠ Es una estimación: no calcular el volumen total con la fórmula (no cuenta pérdidas ni diuresis). Manda el Na medido: tras los bolos, si mejoró, a las 6 y 12 h; si sigue el SF 3%, después de cada bolo. Con poliuria el Na puede subir de golpe.',
  ];
  return { severity: highRisk ? 'red' : 'amber', score: `+${r1}`, label: `mEq/L por cada bolo de 150 ml de SF 3% (estimado)`, lines, tbw, perBolus, limit };
}
