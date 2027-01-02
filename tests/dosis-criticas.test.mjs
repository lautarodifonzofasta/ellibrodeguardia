// Dosis que podían matar y se corrigieron con fuente oficial (diciembre de 2026).
// Si alguna vuelve a escribirse como antes, esta prueba falla.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const raiz = new URL('../content/', import.meta.url);
const limpio = s => s.replace(/<[^>]+>|&shy;/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const mod = id => limpio(readFileSync(new URL(`modules/${id}.html`, raiz), 'utf8'));
const droga = (cat, n) => {
  const d = JSON.parse(readFileSync(new URL(`drugs/${cat}.json`, raiz), 'utf8')).drugs.find(x => x.name.startsWith(n));
  assert.ok(d, n);
  return limpio(d.dose);
};

// [módulo, lo que no puede volver, lo que tiene que decir]
const MODULOS = [
  ['anafilaxia', /Shock: Adrenalina 0,1 mg IV|c\/5–15 min/, /Repetir a los 5 min.*1 ampolla \(1 mg\) en 100 ml de SF, por bomba: 0,5–1 ml\/kg\/h \(70 kg: 35–70 ml\/h\).*Empezar con 1 ml\/kg\/h \(70 kg: 70 ml\/h\) si está hipotenso o desatura.*1 mg por vena es solo para el paro/],
  ['shock', /0,1 mg diluido lento|cada 5–15 min/, /repetir a los 5 min.*Sin respuesta a dos dosis: más volumen e infusión de adrenalina por bomba.*El bolo de 0,1 mg por vena, no/],
  ['agitacion', /c\/30 min hasta sedación|2–5 mg IV\b(?! en)(?=.{0,40}Combinación)|2,5–5 mg IM \(evitar|10–20 mg IV/, /0,5–1 mg IM, repetir a las 2–4 h \(máx 10 mg por día; en el mayor, 5\)[^]*Haloperidol\s*A la hora\s*20 mg por día\s*0,5–1 mg, repetir recién a las 2–4 h\. Máximo 5 mg por día/],
  ['crisis-hta', /0,3–10 mcg\/kg\/min|Tope 10|déficit focal ?PAS <140/, /PAS 130–140, sin bajar de 130 \(si pasa de 220, primero a 160–180\).*0,3–3 mcg\/kg\/min.*Más de 2 acumula cianuro/],
  ['ic-aguda', /5 mcg\/kg\/min si crisis HTA \+ EPA \(proteger de luz\) </, /Más de 2 acumula cianuro/],
  ['tep', /100 mg IV en 2h/, /10 mg en bolo en 1–2 min \+ 90 mg en 2 h.*1,5 mg\/kg.*En paro: 50 mg en bolo/],
  ['dolor-toracico', /0,75 mg\/kg c\/12h\) (?!\.)|ajustar en insuf\. renal|3 meses \(reduce recurrencia 50%\) Reposo|12–15 UI\/kg\/h|en 30 min \+/, /en 30 min \(máx 50 mg\) \+ 0,5 mg\/kg en 60 min \(máx 35 mg\).*máx 100 mg cada una \(≥75 años: 75 mg\).*12 UI\/kg\/h \(máx 1\.000 UI\/h\).*Colchicina 0,5 mg c\/12h.*0,5 mg por día.*claritromicina/],
  ['arritmias', /0,05 mg\/kg IV \+ Fentanilo/, /Si está despierto, sedar sin demorar la descarga.*0,5–1 mg IV en 2 min, sin opioide.*Con shock o coma: sin midazolam, descargar ya[^]*Solo si es regular: Amiodarona 150 mg[^]*FA con WPW\. No dar amiodarona[^]*no cede sola: TV polimorfa\. Desfibrilar, no sincronizar/],
  ['alt-sensorio', /con precaución, solo si BDZ puras/, /Flumazenil: no en un coma sin causa/],
  ['intoxicaciones', /2–4 mg IV c\/5–10 min|VitK 10 mg IV\./, /2 mg IV y duplicar cada 5 min.*sin máximo/],
  ['acv', /Vitamina K 10 mg IV \+|PAS <140|Andexanet/, /PAS 130–140 mmHg, sin bajar de 130.*Vitamina K 10 mg IV en 20–30 min.*CCP 4F 50 UI\/kg IV \(máx 5\.000 UI\), una sola dosis, para los anti-Xa.*Idarucizumab 5 g IV/],
  ['colangitis', /Vitamina K 10 mg IV lento antes/, /Vitamina K 10 mg IV en 20–30 min/],
  ['hemorragia-digestiva', /2–3 h \(máx 50 mg\)|\(reversión parcial\) (?!, también)AAS|5–10 mg IV lento \+/, /1 mg por cada 100 UI de las últimas 2–3 h \(la mitad pasados 30 min del bolo, un cuarto pasadas 2 h\), IV en 10 min, máx 50 mg por dosis.*1 mg por mg.*IV en 10 min, máx 50 mg por dosis/],
  ['tvp', /1 mg\/kg SC c\/12ho? Rivaroxabán/, /Enoxaparina\s*1 mg\/kg SC c\/12 h\s*De elección en embarazo\. Clearance de 15 a 29: una vez por día; con menos de 15 la enoxaparina no va; mejor heparina sódica/],
  ['pcr', /Atropina 2–4 mg IV/, /Atropina 2 mg IV, duplicar c\/5 min/],
  ['higado-descompensado', /20–40 g\/día · UCI ?$/, /Terlipresina 1 mg IV c\/4–6 h.*No empezar con SpO₂ menor de 90%, disnea, sobrecarga de líquidos.*hubo muertes por falla respiratoria/],
  ['disnea', /inicio 45–60 seg\) ?O Rocuronio/, /No con hiperkalemia, miopatía, denervación, inmovilización larga o hipertermia maligna propia o familiar/],
  ['convulsiones', /1–12 mg\/kg\/h/, /1–4 mg\/kg\/h\. Más, solo por horas/],
  ['neutropenia-febril', /Cefepime 2 g IV c\/8h ?Inestable/, /Cefepime 2 g IV c\/8h\. Desde la segunda dosis: 2 g c\/12h con clearance de 30 a 50; 2 g c\/24h con 11 a 29/],
  ['hernia-complicada', /Midazolam 1–2 mg IV con monitoreo/, /Midazolam 1–2 mg IV en 2 min \(desde los 60 años, 0,5 mg\)/],
  ['fiebre', /preferido, seguro/, /1g c\/6h VO\/IV, de elección \(menos de 50 kg: 15 mg\/kg por dosis\)/],
  ['lumbalgia', /1g c\/6h como/, /1 g c\/6 h \(menos de 50 kg: 15 mg\/kg por dosis/],
  ['herpes-zoster', /1g c\/6h VO \+/, /1g c\/6h VO \(menos de 50 kg: 15 mg\/kg por dosis\)/],
];
for (const [id, viejo, nuevo] of MODULOS) {
  test(`${id}: la dosis corregida no vuelve atrás`, () => {
    const t = mod(id);
    assert.doesNotMatch(t, viejo);
    assert.match(t, nuevo);
    assert.match(readFileSync(new URL(`modules/${id}.html`, raiz), 'utf8'), /class="src-line">Fuentes?\b[^<]*(AEMPS|FDA|AHA|Resuscitation Council)/);
  });
}

test('ketorolac: siempre con sus límites y la fuente de ANMAT', () => {
  let n = 0;
  for (const f of readdirSync(new URL('modules/', raiz)).filter(f => f.endsWith('.html'))) {
    const html = readFileSync(new URL(`modules/${f}`, raiz), 'utf8'), t = limpio(html);
    for (const m of t.matchAll(/Ketorolac ((?:10–)?\d0 mg.{0,190})/g)) {
      n++;
      assert.match(m[1], /^10 mg IV/, f);
      assert.match(m[1], /mayores de 65|mismos límites/, f);
      assert.match(html, /ANMAT, prospecto único de ketorolac, Disposición 388\/1993/, f);
    }
  }
  assert.equal(n, 10);
});

const DROGAS = [
  ['cardio', 'Amiodarona', /TV\/FV: 300/, /TV con pulso o FA: 150 mg IV en 10 min.*FA con WPW: no dar/],
  ['cardio', 'Atropina', /^1 mg IV c\/3–5 min \(máx 3 mg\)$/, /Organofosforados: .*duplicar c\/5 min.*sin máximo/],
  ['cardio', 'Digoxina', /Carga 0,5 mg/, /8–12 mcg\/kg en total: la mitad, y después un cuarto c\/6–8h × 2 \(70 kg: 0,4 → 0,2 → 0,2 mg\), nunca más de 1 mg en total.*No cargar si tomó digoxina en las últimas 2 semanas/],
  ['cardio', 'Enoxaparina', /SCA: 0,5 mg\/kg/, /ClCr 15–29: una vez por día; <15: no/],
  ['neuro', 'Midazolam', /0,2 mg\/kg|· Desde 60 años|a cualquier edad/, /^Status del adulto: 10 mg IM una sola vez, también en mayores.*Para sedar o calmar desde los 60 años: 2–3 mg IM o 0,5–1 mg IV/],
  ['neuro', 'Diazepam', /^0,15–0,2 mg\/kg IV ·/, /máx 10 mg por dosis, 5 mg\/min/],
  ['cardio', 'Heparina', /60–70|12–15/, /60 UI\/kg bolo \(máx 4\.000 UI\) → infusión 12 UI\/kg\/h \(máx 1\.000 UI\/h\).*TEP: 80 UI\/kg bolo \(máx 10\.000 UI\) → 18 UI\/kg\/h/],
  ['analgesia', 'Paracetamol', /en hepatópata\)$/, /Menos de 50 kg: 15 mg\/kg c\/6h/],
  ['neuro', 'Alteplase', /100 mg en 2h/, /10 mg en bolo \+ 90 mg en 2 h \(<65 kg: total máx 1,5 mg\/kg\); en paro, 50 mg en bolo/],
  ['neuro', 'Haloperidol', /c\/30 min/, /Adulto mayor: 0,5–1 mg IM, repetir recién a las 2–4 h \(máx 5 mg\/día\)/],
  ['resp', 'Salbutamol', /mcg\/kg\/min/, /250 mcg muy lento/],
  ['resp', 'Sulfato de Magnesio', /→ 1–2 g\/h/, /2 g\/h solo con riñón normal; falla renal: máx 20 g en 48 h contando la carga; si no orina, no empezar la infusión sin magnesemia.*orina menos de 100 ml en 4 h/],
  ['atb', 'Ceftriaxona', /^1–2 g c\/24h IV$/, /Meningitis: 2 g c\/12h/],
  ['atb', 'Vancomicina', /IV \(monitorear nivel\)$/, /a no más de 10 mg\/min \(1 g en 100 min\), nunca en bolo/],
  ['analgesia', 'Ketorolac', /^30 mg/, /^10 mg IV\/IM; después, 10–30 mg c\/8h.*No en mayores de 65, embarazo, asma, deshidratación, anticoagulados/],
  ['analgesia', 'Lidocaína', /s\/adrenalina ·/, /máx 4,5 mg\/kg y nunca más de 300 mg \(desde 67 kg: 30 ml al 1% o 15 al 2%; con 50 kg: 22 ml/],
];
for (const [cat, n, viejo, nuevo] of DROGAS) {
  test(`tabla de drogas: ${n}`, () => {
    const t = droga(cat, n);
    assert.doesNotMatch(t, viejo);
    assert.match(t, nuevo);
  });
}
