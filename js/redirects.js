// Module ids that were renamed or merged into another module. An old link or
// bookmark (#ulcera-perforada) opens the module that replaced it instead of
// the «Módulo en construcción» screen. Add an entry here whenever a module id
// changes; tests/redirects.test.mjs checks that every target exists.
export const REDIRECTS = {
  'obstruccion-intestinal': 'oclusion-intestinal',
  'ulcera-perforada': 'perforacion-visceral',
  'hipocalcemia': 'calcio',
  'hipercalcemia': 'calcio',
  'hipomagnesemia': 'magnesio-fosforo',
};

export function resolveRedirect(id) {
  return Object.hasOwn(REDIRECTS, id) ? REDIRECTS[id] : id;
}
