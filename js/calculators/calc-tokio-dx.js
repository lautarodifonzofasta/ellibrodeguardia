// Criterios diagnósticos de Tokio 2018, Kiriyama et al., J Hepatobiliary Pancreat Sci 2018;25:17.
// A vale 100 por ítem, B 10, C 1: el puntaje dice qué grupos están presentes.
/** @param {number} score */
export function interpret(score) {
  const a = Math.floor(score / 100) > 0;
  const b = Math.floor((score % 100) / 10) > 0;
  const c = score % 10 > 0;
  if (a && b && c) return { severity: 'red', label: 'Diagnóstico definitivo de colangitis', detail: 'Uno de A, uno de B y uno de C. Clasificar la gravedad.' };
  if (a && (b || c)) return { severity: 'amber', label: 'Sospecha de colangitis', detail: 'Uno de A más uno de B o de C. Completar imagen o laboratorio.' };
  if (score === 0) return { severity: 'neutral', label: 'Sin criterios marcados', detail: 'Marcá lo que tenga el paciente: hace falta al menos uno de A más uno de B o de C.' };
  return { severity: 'neutral', label: 'No cumple criterios', detail: 'Hace falta al menos uno de A más uno de B o de C.' };
}
