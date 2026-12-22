import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCORED_CALCULATORS as S } from '../../js/calculators/index.js';

// Second batch (December 2026): SCORTEN, McIsaac, Ottawa ankle/foot and knee, Tokyo 2018
// diagnosis and severity, ROSE, CAM; plus HEART, now requireAll. Every tick combination of the
// decision rules is enumerated the way js/calculators/engine.js adds them up.
const def = id => JSON.parse(readFileSync(new URL(`../../content/calculators/${id}.json`, import.meta.url), 'utf8'));
const opts = id => def(id).groups.flatMap(g => g.options);
function* subsets(list) {
  for (let m = 0; m < 1 << list.length; m++) yield list.filter((_, i) => m & (1 << i));
}
const run = (id, picked) => S[id](picked.reduce((s, o) => s + o.points, 0), { points: picked.map(o => o.points), untestable: [] });

test('all second-batch calculators are registered', () => {
  for (const id of ['calc-scorten', 'calc-mcisaac', 'calc-ottawa-tobillo', 'calc-ottawa-rodilla', 'calc-tokio-dx', 'calc-tokio-grado', 'calc-rose', 'calc-cam'])
    assert.ok(S[id], id);
});

test('SCORTEN: 7 items, ≥5 is 90%, care level does not depend on the score', () => {
  assert.equal(def('calc-scorten').groups.length, 7);
  assert.equal(S['calc-scorten'](5).label, 'Mortalidad 90%');
  assert.equal(S['calc-scorten'](1).detail, S['calc-scorten'](4).detail);
});

test('McIsaac: −1 to 5; age bands 3–14 +1, 15–44 0, ≥45 −1', () => {
  const age = def('calc-mcisaac').groups.find(g => g.id === 'mi-edad').options.map(o => o.points);
  assert.deepEqual(age, [1, 0, -1]);
  assert.deepEqual([-1, 1, 2, 3, 4, 5].map(s => S['calc-mcisaac'](s).severity), ['green', 'green', 'amber', 'amber', 'red', 'red']);
});

test('Ottawa ankle/foot: every combination decodes as the rule says', () => {
  const o = Object.fromEntries(opts('calc-ottawa-tobillo').map(x => [x.points, x]));
  for (const picked of subsets(Object.values(o))) {
    const p = new Set(picked.map(x => x.points));
    const r = run('calc-ottawa-tobillo', picked);
    if (p.has(1000) || p.has(1001) || p.has(1002)) { assert.match(r.label, /no aplica/); continue; }
    const zone = p.has(501) || p.has(502);
    const ankle = p.has(11) || p.has(12) || (p.has(30) && (p.has(501) || !zone));
    const foot = p.has(21) || p.has(22) || (p.has(30) && (p.has(502) || !zone));
    const want = ankle && foot ? 'Radiografía de tobillo y de pie' : ankle ? 'Radiografía de tobillo' : foot ? 'Radiografía de pie' : 'Sin criterios marcados';
    assert.equal(r.label, want, [...p].join(','));
  }
});

test('Ottawa knee: exclusions win, children 5–17 still get a verdict', () => {
  const all = opts('calc-ottawa-rodilla');
  for (const picked of subsets(all)) {
    const p = new Set(picked.map(x => x.points));
    const r = run('calc-ottawa-rodilla', picked);
    if (p.has(1000) || p.has(1001) || p.has(1002)) assert.match(r.label, /no aplica/);
    else assert.equal(r.label, [...p].some(x => x >= 1 && x <= 5) ? 'Radiografía de rodilla' : 'Sin criterios marcados');
  }
});

test('Tokyo 2018 diagnosis: suspected A + (B or C), definite A + B + C', () => {
  const groups = def('calc-tokio-dx').groups;
  for (const picked of subsets(groups.flatMap(g => g.options))) {
    const inG = id => picked.some(o => groups.find(g => g.id === id).options.includes(o));
    const [a, b, c] = ['tk-a', 'tk-b', 'tk-c'].map(inG);
    const r = run('calc-tokio-dx', picked).label;
    assert.equal(r, a && b && c ? 'Diagnóstico definitivo de colangitis' : a && (b || c) ? 'Sospecha de colangitis' : picked.length ? 'No cumple criterios' : 'Sin criterios marcados');
  }
});

test('Tokyo 2018 severity: any organ dysfunction is III, two grade-II items is II', () => {
  const [g3, g2] = def('calc-tokio-grado').groups;
  for (const picked of subsets([...g3.options.slice(0, 2), ...g2.options])) {
    const n3 = picked.filter(o => g3.options.includes(o)).length;
    const n2 = picked.filter(o => g2.options.includes(o)).length;
    assert.match(run('calc-tokio-grado', picked).label, n3 ? /^Grado III/ : n2 >= 2 ? /^Grado II —/ : /^Grado I —/);
  }
});

test('ROSE: positive with any criterion; unmeasured BNP or Hb makes a negative incomplete', () => {
  assert.equal(S['calc-rose'](1).severity, 'red');
  assert.equal(S['calc-rose'](0, { untestable: ['BNP'] }).label, 'ROSE incompleto');
  assert.equal(S['calc-rose'](0, { untestable: [] }).label, 'ROSE negativo');
});

test('CAM: positive only with 1 and 2 and (3 or 4)', () => {
  for (const f1 of [0, 100]) for (const f2 of [0, 10]) for (const f3 of [0, 1]) for (const f4 of [0, 1]) {
    const pos = f1 && f2 && (f3 || f4);
    assert.equal(S['calc-cam'](f1 + f2 + f3 + f4).severity, pos ? 'red' : 'neutral');
  }
});

test('HEART waits for all five sections', () => {
  const d = def('calc-heart');
  assert.equal(d.requireAll, true);
  assert.equal(d.maxScore, 10);
});
