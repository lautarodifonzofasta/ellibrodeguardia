// Gravedad de Tokio 2018, Kiriyama et al., J Hepatobiliary Pancreat Sci 2018;25:17; conducta y
// derivación: Miura et al., J Hepatobiliary Pancreat Sci 2018;25:31 (figura 2 y tabla 5).
// Disfunción de órgano vale 100 cada una; criterios de grado II, 1 cada uno.
/** @param {number} score */
export function interpret(score) {
  if (score >= 100) return { severity: 'red', label: 'Grado III — grave', detail: 'Hemocultivos y antibiótico; soporte de órganos en terapia intensiva; drenaje biliar lo antes posible, a la par del soporte; con shock, dentro de las 6 h. Si no mejora, es motivo para drenar, no para esperar. Si el centro no puede drenar o no tiene terapia intensiva, derivar de inmediato.' };
  if (score >= 2) return { severity: 'amber', label: 'Grado II — moderada', detail: 'Hemocultivos; antibiótico y drenaje biliar temprano, idealmente dentro de las 24 h (endoscópico o percutáneo). Si el centro no puede drenar, derivar.' };
  return { severity: 'amber', label: 'Grado I — leve', detail: 'Solo si ya revisaste todos los criterios de grado II y III. Si cumple criterios diagnósticos: antibiótico. Si no responde en 24 h o hay litiasis coledociana, manejar como moderada (drenaje, tratar la causa).' };
}
