// Lo que corrigió el control droga por droga de diciembre de 2026: que no vuelva.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const leer = p => readFileSync(new URL(`../content/${p}`, import.meta.url), 'utf8');
const plano = s => s.replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&shy;|\u00ad/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const tabla = id => Object.fromEntries(['cardio', 'neuro', 'resp', 'analgesia'].flatMap(f => JSON.parse(leer(`drugs/${f}.json`)).drugs).map(d => [d.name.split(' ')[0], `${d.dose} | ${d.caution}`]))[id];
const casos = [
  ['convulsiones', /Fenitoína 20 mg\/kg IV \(máx 1500 mg\), a no más de 50 mg\/min; en mayores o cardiópatas, a no más de 25 mg\/min/, /máx 50 mg\/min\) — diluir|cardiópatas, 25 —/],
  ['pcr', /Solo con potasio bajo medido/, /ClK 20–40 mEq IV diluido lento/],
  ['intoxicaciones', /2 mg IV o IM \(5 ampollas; nasal, solo con spray\)/, /2 mg IV, IM o nasal/],
  ['intoxicaciones', /Pralidoxima 1–2 g en 100 ml de SF, IV en 15–30 min .*400 mg\/h/, /Pralidoxima 1–2g IV en 30 min/],
  ['ginecoobs', /nunca en bolo IV .*20 UI en 1\.000 ml de SF o Ringer a 250 ml\/h/, /10 UI IM o IV lento inmediato/],
  ['asma', /es anafilaxia|alérgeno/, null],
  ['hiperkalemia', /10 UI son 0,1 ml/, null],
  ['intoxicaciones', /medir la bebida pura y recién después diluirla/, /bebida de 40% diluida/],
  ['intoxicaciones', /50 UI\/kg \(máx 5\.000 UI\)/, /25 con RIN 2–3,9, 35/],
  ['dengue', /500 mg en adultos y 10 mg\/kg en niños; .*menores de 3 meses/, /Dipirona 500 mg VO/],
  ['arbovirosis', /500 mg en adultos y 10 mg\/kg en niños/, /Dipirona 500 mg VO/],
  ['dolor-toracico', /Con menos de 15 no va la enoxaparina: heparina sódica 60 UI\/kg IV en bolo \(máx 4\.000 UI\)/, /no, heparina sódica/],
  ['sepsis', /No más de 10 mg por minuto .*nunca en bolo/, null],
  ['tep', /HNF si está inestable, puede necesitar trombólisis o tiene depuración <30/, /Ahí, enoxaparina o HNF/],
  ['magnesio-fosforo', /calcio muy bajo o fósforo alto/, /Con potasio >4 mEq\/L o insuficiencia renal/],
];
for (const [id, si, no] of casos) test(`${id}: ${String(si).slice(1, 48)}`, () => {
  const t = plano(leer(`modules/${id}.html`)).replace(/\s+([.,;:)])/g, '$1');
  assert.match(t, si);
  if (no) assert.doesNotMatch(t, no);
});
test('la tabla de drogas dice lo mismo que los módulos', () => {
  assert.match(tabla('Fenitoína'), /máx 1500 mg.*mayores o cardiópatas, a no más de 25 mg\/min.*No con bradicardia/);
  assert.match(tabla('Naloxona'), /5 ampollas.*vigilar 6 h/);
  assert.match(tabla('Nitroglicerina'), /riociguat/);
  assert.match(tabla('Metoprolol'), /PAS menor de 100/);
  assert.match(tabla('Morfina'), /después, 2–3 mg c\/5–10 min/);
  assert.match(tabla('Tramadol'), /metadona/);
  assert.match(tabla('Haloperidol'), /Delirium: 0,5–1 mg IM, repetir recién a las 2–4 h/);
  assert.match(tabla('Midazolam'), /no en shock.*alcohol u opioides/);
  assert.match(tabla('Atropina'), /Mobitz II/);
  assert.match(tabla('Lorazepam'), /Ansiedad: 1–2 mg SL o VO/);
});
