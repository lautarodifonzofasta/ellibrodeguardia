// Audit of 22/12: every calculator in the app, run through every combination
// of answers it can take (or a large fixed-seed sample where there are too
// many), plus the rules that keep a verdict from showing on incomplete data.
// The per-calculator tests check the clinical values; this one checks that
// nothing anywhere returns a broken, empty or impossible result.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SCORED_CALCULATORS, FORM_CALCULATORS } from '../../js/calculators/index.js';
import { readValues } from '../../js/calculators/form-engine.js';
import { compute as gestationalAge, MAX_DAYS } from '../../js/calculators/gestational-age.js';

const root = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const meta = JSON.parse(read('content/meta.json'));
const definition = id => JSON.parse(read(`content/calculators/${id}.json`));
const SEVERITIES = new Set(['red', 'amber', 'green', 'neutral']);
const BROKEN = /undefined|NaN|Infinity|\[object/;

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const standalone = Object.entries(meta).filter(([, m]) => m.type === 'calculator').map(([id]) => id);
const embedded = [...new Set(readdirSync(new URL('content/modules/', root))
  .flatMap(f => [...read(`content/modules/${f}`).matchAll(/data-calculator="([^"]+)"/g)].map(m => m[1])))];
const allIds = [...new Set([...standalone, ...embedded])].sort();

test('every calculator, standalone or embedded, has its content and its logic', () => {
  assert.equal(allIds.length, 32, `32 JSON calculators (+ BISAP and gestational age inline): ${allIds.join(', ')}`);
  for (const id of allIds) {
    const d = definition(id);
    assert.equal(d.id, id);
    if (d.groups) assert.equal(typeof SCORED_CALCULATORS[id], 'function', `${id} registered as scored`);
    else assert.equal(typeof FORM_CALCULATORS[id], 'function', `${id} registered as form`);
  }
});

function checkResult(id, r, what) {
  assert.ok(r && SEVERITIES.has(r.severity), `${id} ${what}: severity ${r && r.severity}`);
  assert.ok(typeof r.label === 'string' && r.label.trim(), `${id} ${what}: empty label`);
  const text = [r.label, r.detail ?? '', r.detailHtml ?? '', ...(r.lines ?? []), r.score ?? '', r.scoreText ?? ''].join(' ');
  assert.doesNotMatch(text, BROKEN, `${id} ${what}: ${text}`);
}

const scoredIds = allIds.filter(id => definition(id).groups);

for (const id of scoredIds) {
  test(`${id}: every combination of answers gives a well-formed result`, () => {
    const d = definition(id);
    const interpret = SCORED_CALCULATORS[id];
    // Each group's possible selections: single = one option (or none, unless
    // requireAll), multi = any subset.
    const choices = d.groups.map(g => {
      if (g.type === 'single') return g.options.map(o => [o]);
      const subsets = [];
      for (let mask = 0; mask < 2 ** g.options.length; mask++) subsets.push(g.options.filter((_, i) => mask & (1 << i)));
      return subsets;
    });
    const total = choices.reduce((n, c) => n * c.length, 1);
    const run = picks => {
      const selected = picks.flat();
      const points = selected.map(o => o.points);
      const score = points.reduce((a, b) => a + b, 0);
      const untestable = d.groups.flatMap((g, i) => picks[i].some(o => o.untestable) ? [g.code ?? g.label ?? g.id] : []);
      checkResult(id, interpret(score, { untestable, points }), `score ${score}`);
      return score;
    };
    let max = -Infinity;
    if (total <= 300000) {
      const idx = choices.map(() => 0);
      for (let n = 0; n < total; n++) {
        max = Math.max(max, run(idx.map((k, g) => choices[g][k])));
        for (let g = 0; g < idx.length; g++) { if (++idx[g] < choices[g].length) break; idx[g] = 0; }
      }
    } else {
      const rnd = mulberry32(2212);
      for (let n = 0; n < 60000; n++) run(choices.map(c => c[Math.floor(rnd() * c.length)]));
      max = d.groups.reduce((s, g) => s + (g.type === 'single' ? Math.max(...g.options.map(o => o.points)) : g.options.reduce((a, o) => a + Math.max(0, o.points), 0)), 0);
    }
    if (d.maxScore !== undefined) assert.equal(max, d.maxScore, `${id}: maxScore`);
  });
}

// One tap on a single-choice item used to give a verdict (HEART, Blatchford,
// SOFA, CHA₂DS₂-VA): a scale with single-choice items must wait for all of
// them, and a checklist inside it may only be left empty if it says so.
test('no verdict before every single-choice item is answered', () => {
  for (const id of scoredIds) {
    const d = definition(id);
    if (!d.groups.some(g => g.type === 'single')) continue;
    assert.equal(d.requireAll, true, `${id} needs requireAll`);
    for (const g of d.groups.filter(g => g.type === 'multi')) assert.equal(g.optional, true, `${id}: checklist ${g.id} must be optional`);
    assert.ok(!d.showInitialResult, `${id}: no initial verdict`);
  }
});

const SAMPLE_NUMBERS = [undefined, 0, -5, 0.5, 1, 7.35, 15, 30, 45, 60, 100, 105, 120, 134, 135, 150, 175, 250, 500, 900, 1e6];

for (const id of allIds.filter(id => FORM_CALCULATORS[id])) {
  test(`${id}: empty, impossible and edge inputs never give a broken result`, () => {
    const d = definition(id);
    const compute = FORM_CALCULATORS[id];
    const rnd = mulberry32(id.length * 7919);
    const pick = inp => {
      if (inp.type === 'select') return inp.options[Math.floor(rnd() * inp.options.length)].value;
      if (inp.type === 'check') return rnd() < 0.5;
      const pool = [...SAMPLE_NUMBERS, inp.min, inp.max];
      if (inp.min !== undefined && inp.max !== undefined) pool.push(inp.min + rnd() * (inp.max - inp.min));
      return pool[Math.floor(rnd() * pool.length)];
    };
    let results = 0;
    for (let n = 0; n < 20000; n++) {
      const values = Object.fromEntries(d.inputs.map(inp => [inp.id, pick(inp)]));
      const r = compute(values);
      if (r === null) continue;
      results++;
      checkResult(id, r, JSON.stringify(values));
    }
    assert.ok(results > 0, `${id}: the sample reached at least one result`);
    const empty = Object.fromEntries(d.inputs.map(inp => [inp.id, inp.type === 'check' ? false : inp.type === 'select' ? (inp.default ?? '') : undefined]));
    assert.equal(compute(empty), null, `${id}: nothing entered → no result`);
  });
}

test('typed text: decimal comma, blanks and junk', () => {
  const d = { inputs: [{ id: 'x', type: 'number' }] };
  const v = raw => readValues(d, () => raw).x;
  assert.equal(v('7,35'), 7.35);
  assert.equal(v(' 7.35 '), 7.35);
  for (const junk of ['', ' ', 'abc', '1e3', '0x10', '7,3,5', '--1']) assert.equal(v(junk), undefined, JSON.stringify(junk));
});

test('gestational age: every day from a week in the future to past 45 weeks', () => {
  const now = new Date(2026, 11, 22, 12);
  for (let offset = -7; offset <= MAX_DAYS + 7; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const fum = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const r = gestationalAge(fum, now);
    if (offset < 0 || offset > MAX_DAYS) { assert.ok(r.error, `offset ${offset}`); continue; }
    assert.equal(r.weeks * 7 + r.days, offset);
    assert.match(r.dueDate, /^\d\d\/\d\d\/\d{4}$/);
    assert.equal(r.postTerm, offset >= 294);
  }
});
