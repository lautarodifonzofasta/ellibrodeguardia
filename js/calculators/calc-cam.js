// CAM, Inouye et al., Ann Intern Med 1990;113:941: delirium probable = 1 y 2, más 3 o 4.
// 1 vale 100, 2 vale 10, 3 y 4 valen 1: el puntaje dice qué criterios están.
/** @param {number} score */
export function interpret(score) {
  const f1 = Math.floor(score / 100) > 0;
  const f2 = Math.floor((score % 100) / 10) > 0;
  const f34 = score % 10 > 0;
  if (f1 && f2 && f34) return { severity: 'red', label: 'CAM positivo: probable delirium', detail: 'Buscar la causa siempre: infección, fármacos, metabólico, hipoxia, retención urinaria, dolor, abstinencia.' };
  return { severity: 'neutral', label: 'CAM negativo', detail: 'No descarta delirium, sobre todo el hipoactivo. Si hay sospecha o el cuadro fluctúa, volver a evaluar.' };
}
