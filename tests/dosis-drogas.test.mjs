// Lo que corrigió el control droga por droga de diciembre de 2026: que no vuelva.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const leer = p => readFileSync(new URL(`../content/${p}`, import.meta.url), 'utf8');
const plano = s => s.replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&shy;|\u00ad/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const tabla = id => Object.fromEntries(['cardio', 'neuro', 'resp', 'analgesia', 'atb'].flatMap(f => JSON.parse(leer(`drugs/${f}.json`)).drugs).map(d => [d.name.split(' ')[0], `${d.dose} | ${d.caution}`]))[id];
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
  // antieméticos, sumatriptán, quetiapina, tiamina y penicilinas (26/12/2026)
  ['hemorragia-digestiva', /mirar antes el QT y el potasio\. Eritromicina 250 mg IV en 100 ml de SF, en 20–60 min \(nunca en bolo: da arritmias; no con QT largo.*Entre 30 y 120 min antes, Eritromicina 250 mg IV en 100 ml de SF, en 20–60 min: nunca en bolo, y no con QT largo/, /Eritromicina previa/],
  ['meningitis', /Penicilina G sódica 4 millones de UI IV c\/4 h, diluida y en 30 min \(nunca la benzatínica: por vena mata\) o Ceftriaxona.*La sódica, con falla renal: la primera completa; después, 3 millones c\/4 h con clearance de 30 a 49; 2 millones/, /Penicilina G 4 MU/],
  ['meningitis', /Sin alergia a la penicilina: Ceftriaxona 2 g IV c\/12 h.*Con alergia a la penicilina, ampicilina no.*Meropenem 2 g IV c\/8 h en lugar de ceftriaxona y ampicilina; la vancomicina va igual.*máx\. 320 mg por dosis.*en 60–90 min, nunca en bolo/, /Siempre: Ceftriaxona/],
  ['meningitis', /Con falla renal, la primera dosis va completa\. Las siguientes, según el clearance \(ml\/min\): ?Ceftriaxona: con menos de 10.*Ampicilina: c\/6 h con 30 a 49; c\/8 h con 10 a 29, y c\/12 h con menos de 10/, null],
  ['itu', /Con clearance menor de 45, nitrofurantoína no: dar cefalexina 500 mg c\/12 h/, null],
  ['lumbalgia', /No dar si toma ciprofloxacina/, null],
  ['celulitis', /Por vena, nunca en bolo ?Vancomicina: no más de 10 mg por minuto.*Clindamicina: 600 mg en 50 ml o más, en 20 min o más/, null],
  ['neutropenia-febril', /Vancomicina 15–20 mg\/kg IV c\/12h, a no más de 10 mg por minuto/, null],
  ['rpm-puerperal', /Vancomicina 15–20 mg\/kg IV c\/12h, a no más de 10 mg por minuto/, null],
  ['sepsis', /Es una penicilina, igual que la ampicilina: no en alérgicos\. En su lugar, Meropenem 1 g IV c\/8 h/, null],
  ['ojo-rojo', /Manitol 20% 1–1,5 g\/kg IV en 30–45 min\. No en diálisis ni si no orina, ni con hipotensión/, null],
  ['epoc', /no dar si toma teofilina/, null],
  ['sepsis', /Piperacilina-tazobactam: c\/8 h con clearance de 20 a 39 y c\/12 h con menos de 20\. Meropenem: c\/12 h con 26 a 50/, null],
  ['neumonia', /el de 875\/125 no va.*Levofloxacina: la primera de 750 mg; después, 750 mg c\/48 h con 20 a 49/, /estas cambian/],
  ['celulitis', /Con el riñón enfermo, la dosis cambia.*Piperacilina-tazobactam: c\/8 h con 20 a 39.*Cefalexina: máximo 500 mg c\/12 h con 30 a 59.*TMP-SMX: la mitad con 15 a 29; con menos de 15 no se recomienda/, null],
  ['sepsis', /Claritromicina: en 250 ml y en 60 min, nunca en bolo\. No con QT largo ni con potasio o magnesio bajos/, null],
  ['neumonia', /Claritromicina y azitromicina: 500 mg en 250 ml y en 60 min.*Con QT largo, o potasio o magnesio bajos, no van claritromicina, azitromicina ni levofloxacina/, null],
  ['otitis', /Paracetamol 1 g VO c\/6–8 h o Ibuprofeno 400 mg VO c\/8 h\. Con embarazo.*solo paracetamol\. Niños: ibuprofeno 10 mg\/kg/, null],
  ['oclusion-intestinal', /Ondansetrón 4–8 mg IV \(mirar el QT y el potasio\)/, null],
  ['cefalea', /IMAO \(tampoco hasta 2 semanas después de dejarlo\)/, null],
  ['cefalea', /hasta 2 inyecciones en 24 h, con 1 h o más entre una y otra/, null],
  ['agitacion', /con QT normal, quetiapina/, /ninguna de las dos: quetiapina/],
  ['hepato-embarazo', /Con hipoglucemia, primero la glucosa/, /Siempre dar Tiamina ANTES/],
  ['otitis', /Amoxicilina-clavulánico 875\/125 mg VO c\/12 h × 7 días en adultos y desde los 40 kg/, /80–90 mg\/kg\/día \(comp\. de amox\.\)/],
  ['abdomen-ginecologico', /Clindamicina 900 mg IV c\/8h \(diluida, en 30 min, nunca en bolo/, null],
  ['trauma-menor', /Clindamicina 900 mg IV c\/8 h \(diluida, en 30 min, nunca en bolo/, null],
  ['celulitis', /TMP-SMX 160\/800 mg c\/12 h × 5–7 días \(no si toma metotrexato; con acenocumarol, controlar el RIN\).*primera opción si toma IECA, ARA II o espironolactona/, null],
  ['mordeduras', /no si toma metotrexato, IECA, ARA II o espironolactona\)\. Con metotrexato, tampoco ciprofloxacina: levofloxacina\. Con acenocumarol, controlar el RIN/, null],
  ['brucelosis', /160\/800 mg c\/12h \(no si toma metotrexato; si toma IECA, ARA II o espironolactona, medir el potasio antes de empezar/, /Si no puede recibir doxiciclina: /],
  ['meningitis', /No con alergia a sulfas\. Si toma metotrexato, en el embarazo/, null],
  ['herpes-zoster', /Aciclovir IV ya, la primera completa y las demás según el clearance/, /IV ya, ajustado al clearance/],
  ['herpes-zoster', /Solo con clearance bajo y sin fiebre.*suspender el antiviral/, /nada de eso/],
  ['herpes-zoster', /Con obesidad, los mg\/kg van por el peso ajustado/, null],
  ['abuso-sexual', /Darunavir\/ritonavir.*Nunca con ergotamina/, null],
  ['sinusitis', /Si el frasco no dice «liposomal», esa dosis mata: la anfotericina convencional/, null],
  ['herpes-zoster', /Foscarnet IV: la dosis la indica infectología, según el riñón.*nunca en bolo/, /40 mg\/kg c\/8h IV · Interconsulta/],
  ['ginecoobs', /Penicilina G sódica 3–4 millones de UI IV c\/4 h, diluida y en 30 min \(nunca la benzatínica: por vena mata\)/, /Sumar penicilina G y clindamicina/],
  ['neutropenia-febril', /Desde la segunda dosis: 2 g c\/12h con clearance de 30 a 50; 2 g c\/24h con 11 a 29, y 1 g c\/24h con 10 o menos/, null],
  ['neutropenia-febril', /Stevens-Johnson, necrólisis o DRESS ?Ningún betalactámico, tampoco en shock: ni meropenem ni aztreonam/, null],
  ['neumonia', /El linezolid no va con IMAO/, null],
  ['hemorragia-digestiva', /Somatostatina 250 mcg IV en 3 min.*en la embarazada, solo octreótido/, null],
  ['higado-descompensado', /1 g\/kg\/día IV \(máximo 100 g por día\)/, null],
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
  assert.match(tabla('Ondansetrón'), /no con QT largo, y corregir antes potasio y magnesio.*máx 8 mg por día/);
  assert.match(tabla('Metoclopramida'), /5 mg por dosis con menos de 60 kg.*feocromocitoma, epilepsia ni Parkinson/);
  assert.match(tabla('Piperacilina-tazobactam'), /ClCr 20–39: la primera completa y después c\/8 h; &lt;20: c\/12 h.*no en alérgicos/);
  assert.match(tabla('Ampicilina-sulbactam'), /ClCr 15–29: la primera completa y después c\/12 h/);
  assert.match(tabla('Meropenem'), /ClCr 26–50: la primera completa y después c\/12 h.*No con valproato/);
  assert.match(tabla('Levofloxacina'), /ClCr 20–49: 750 mg c\/48 h/);
  assert.match(tabla('Claritromicina'), /nunca en bolo · ClCr &lt;30: la mitad · No con QT largo ni con potasio o magnesio bajos/);
  assert.match(tabla('Vancomicina'), /nunca en bolo \(monitorear nivel\).*Con falla renal, la primera completa/);
  assert.match(tabla('Levofloxacina'), /ni con QT largo o potasio bajo/);
  assert.match(tabla('Ceftriaxona'), /no junto con Ringer lactato ni calcio IV.*La preparada con lidocaína, solo IM: nunca por vena/);
  assert.match(tabla('Clindamicina'), /en 20 min o más.*nunca en bolo/);
  assert.match(tabla('Ciprofloxacina'), /No con tizanidina/);
  assert.match(tabla('Clindamicina'), /C\. difficile: suspender la clindamicina y no dar loperamida/);
  assert.match(tabla('Metronidazol'), /en 30–60 min, nunca en bolo.*Child-Pugh C\), la mitad.*controlar el RIN/);
});
test('la clindamicina por vena dice a qué velocidad en todos los módulos que la indican', () => {
  const ids = readdirSync(new URL('../content/modules', import.meta.url)).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((id) => /Clindamicina (600|900)[^.;]{0,8} mg IV/.test(plano(leer(`modules/${id}.html`))));
  assert.ok(ids.length >= 6, ids.join());
  for (const id of ids) assert.match(plano(leer(`modules/${id}.html`)), /[Cc]lindamicina[^.]{0,60}en (20|30) min/, id);
});
const PISADOS = [
  /c\/\d+ h con (?:clearance menor de|menos de) \d+[;,y ]+(?:y )?(?:la mitad )?c\/\d+ h con menos de/,
  /la mitad con menos de \d+; con menos de \d+/,
  /(?:ClCr|[Cc]learance) (?:<|&lt;|menor de )\s*\d+: [^.;·]{0,40}[.;·] ?(?:[Cc]on )?(?:<|&lt;|menos de)\s*\d+/,
  /(\d+)[–-](\d+): [^;.]{3,40}[;.] ?(?:[Cc]learance )?(\d+)[–-]\1:/,
  /con (\d+)[–-]\d+, [^;]{3,20}; (\d+)[–-]\1,/,
];
test('los cortes de clearance van en franjas: ninguno se pisa con el siguiente', () => {
  for (const f of readdirSync(new URL('../content/modules', import.meta.url)).filter((x) => x.endsWith('.html'))) {
    const t = plano(leer(`modules/${f}`));
    for (const x of PISADOS) assert.doesNotMatch(t, x, f);
  }
  for (const f of readdirSync(new URL('../content/drugs', import.meta.url)).filter((x) => x.endsWith('.json'))) for (const x of PISADOS) assert.doesNotMatch(leer(`drugs/${f}`), x, f);
});
test('lo que marcó la última lectura del 26/12 a la noche', () => {
  const t = (id) => plano(leer(`modules/${id}.html`)).replace(/\s+([.,;:)])/g, '$1');
  assert.match(t('dolor-toracico'), /ClCr de 15 a 29: 1 mg\/kg una vez por día\. Con menos de 15 no va la enoxaparina/);
  assert.match(t('tvp'), /De elección en embarazo\. Con clearance menor de 30, mejor heparina sódica\. Si no hay bomba o KPTT: con 15 a 29, enoxaparina una vez por día; con menos de 15 no va.*Preferirla con clearance (?:&lt;|<)30.*Enoxaparina con clearance de 15 a 29: 20–30 mg por día; con menos de 15 no va/);
  assert.match(t('herpes-genital'), /Valaciclovir, con 10 a 29: el esquema de 1 g c\/12 h pasa a 1 g por día/);
  assert.match(t('sinusitis'), /Con clearance menor de 30, el de 875\/125 no va/);
  assert.match(t('trauma-menor'), /la clindamicina del paso 1 \(si la alergia fue leve, sumada a la cefazolina\)/);
  assert.match(t('herpes-zoster'), /con 25–49, c\/12 h; 10–24, c\/24 h; menos de 10, la primera completa y después la mitad c\/24 h.*En diálisis, la dosis más baja de cada uno/);
  assert.match(t('herpes-zoster'), /Duloxetina 30–60 mg\/día VO ?Moderada\. No con clearance menor de 30/);
  assert.match(t('herpes-genital'), /Famciclovir: con 40 a 59 solo cambia el esquema de 1 g c\/12 h, que pasa a 500 mg c\/12 h/);
  assert.match(t('neumonia'), /con clearance de 31 a 60, 30 mg c\/12 h; de 11 a 30, 30 mg por día; en diálisis, 30 mg ya y al terminar cada sesión/);
  assert.match(t('neutropenia-febril'), /Piperacilina-tazobactam 4,5 g IV c\/6h\. Desde la segunda dosis: c\/8h con clearance de 20 a 39; c\/12h con menos de 20/);
  for (const id of ['neutropenia-febril', 'otitis']) assert.match(t(id), /30 a 59/, id);
  assert.match(t('brucelosis'), /Con ictericia, ni rifampicina ni trimetoprima-sulfametoxazol: el esquema lo elige infectología/);
  assert.match(t('sinusitis'), /Ibuprofeno 400–600 mg c\/8h: no con riñón afectado, deshidratación, embarazo.*Doxiciclina 100 mg c\/12 h \(no en el embarazo/);
  for (const id of ['ginecoobs', 'hta-gestacional']) assert.match(t(id), /[Cc]on clearance menor de 30: 1 g\/h como máximo.*20 g en 48 h contando la carga: se corta a las 15 h/, id);
  assert.match(t('higado-descompensado'), /es una penicilina: con alergia, meropenem; con Stevens-Johnson, necrólisis o DRESS previos, ningún betalactámico.*Piperacilina-tazobactam: c\/8 h con 20 a 39; c\/12 h con menos de 20/);
  for (const d of ['Ciprofloxacina', 'Levofloxacina', 'Claritromicina']) assert.match(tabla(d), /Con acenocumarol, controlar el RIN/, d);
});

test('TEP y TVP con clearance menor de 30: heparina sódica, y debajo lo que dice la guía estadounidense', () => {
  const t = (id) => plano(leer(`modules/${id}.html`)).replace(/\s+([.,;:)])/g, '$1');
  for (const m of ['tep', 'tvp']) assert.match(t(m), /AHA\/ACC 2026\) difiere:.*no exceptúa al riñón\. Con clearance menor de 30 la pasa a una vez por día/);
  assert.match(t('tep'), /con clearance de 15 a 29 y sin bomba o KPTT: enoxaparina 1 mg\/kg SC una vez por día; con menos de 15 no va/);
});
