import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSearchIndex, search } from '../../js/search-engine.js';

// How the ER actually asks for the newer content: patient words in the home box
// ("¿Qué tiene el paciente?", clinical modules only, like js/home.js) and score
// names in the search modal (everything, like js/search.js). If a keyword or
// alias change moves one of these, fix the content, not the expectation.

const read = path => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const meta = read('content/meta.json');
const index = buildSearchIndex(meta, read('content/motivos.json'));

const HOME = { kinds: ['mod'] };
const top = (query, opts) => search(index, query, opts)?.[0]?.id;
const first = (query, opts) => search(index, query, opts)?.[0];

const homeBox = [
  ['vomita sangre', 'hemorragia-digestiva'],
  ['vómito en borra de café', 'hemorragia-digestiva'],
  ['hace caca negra', 'hemorragia-digestiva'],
  ['rectorragia', 'hemorragia-digestiva'],
  ['sangrado por el ano', 'hemorragia-digestiva'],
  ['deposiciones con sangre roja', 'hemorragia-digestiva'],
  ['ataque de asma', 'asma'],
  ['primera crisis convulsiva', 'convulsiones'],
  ['le duele la cabeza', 'cefalea'],
  ['deposiciones líquidas', 'gastroenteritis'],
  ['status asmático', 'asma'],
  ['le chifla el pecho', 'asma'],
  ['asma primera hora', 'asma'],
  ['EPOC descompensado', 'epoc'],
  ['retenedor de CO2', 'epoc'],
  ['ventilación no invasiva', 'epoc'],
  ['no puede respirar', 'disnea'],
  ['dolor de cabeza toda la familia', 'monoxido'],
  ['brasero', 'monoxido'],
  ['respiró humo en un incendio', 'monoxido'],
  ['retención urinaria', 'rao'],
  ['HPB', 'rao'],
  ['flojo de vientre', 'gastroenteritis'],
  ['comió algo en mal estado', 'gastroenteritis'],
  ['SUH', 'gastroenteritis'],
  ['dolor testicular', 'escroto-agudo'],
  ['golpe en los testículos', 'escroto-agudo'],
  ['torsión', 'escroto-agudo'],
  ['torsión ovárica', 'torsion-ovario'],
  ['se cortó la mano', 'heridas'],
  ['necesita puntos', 'heridas'],
  ['sutura', 'heridas'],
  ['antitetánica', 'heridas'],
  ['clavo oxidado', 'heridas'],
  ['lo mordió un perro', 'mordeduras'],
  ['mordedura de gato', 'mordeduras'],
  ['murciélago', 'mordeduras'],
  ['antirrábica', 'mordeduras'],
  ['se torció el tobillo', 'trauma-menor'],
  ['esguince', 'trauma-menor'],
  ['fractura expuesta', 'trauma-menor'],
  ['se le salió el hombro', 'trauma-menor'],
  ['escafoides', 'trauma-menor'],
  ['golpe en la cabeza', 'tec'],
  ['herida de arma blanca', 'politrauma'],
  // Módulos de diciembre 2026
  ['hizo quimio y tiene fiebre', 'neutropenia-febril'],
  ['neutropénico febril', 'neutropenia-febril'],
  ['le pica todo el cuerpo', 'prurito'],
  ['picazón', 'prurito'],
  ['sarna', 'escabiosis'],
  ['piojos', 'escabiosis'],
  ['sarpullido', 'dermatologia'],
  ['manchas en palmas y plantas', 'dermatologia'],
  ['sífilis', 'sifilis'],
  ['VDRL positiva', 'sifilis'],
  ['penicilina benzatínica', 'sifilis'],
  ['se le despega la piel', 'farmacodermias'],
  ['Stevens-Johnson', 'farmacodermias'],
  ['se le hinchó la cara', 'urticaria'],
  ['ronchas', 'anafilaxia'],
  ['dengue', 'dengue'],
  ['dolor detrás de los ojos', 'dengue'],
  ['fiebre y dolor de cuerpo', 'fiebre-regional'],
  ['chikungunya', 'arbovirosis'],
  ['queso de cabra', 'brucelosis'],
  ['inundación', 'leptospirosis'],
  ['ratones', 'hantavirus'],
  ['mal de los rastrojos', 'fha'],
  ['chorizo casero', 'triquinosis'],
  ['loro', 'psitacosis'],
  ['embarazo ectópico', 'embarazo-ectopico'],
  ['ectópico', 'embarazo-ectopico'],
  ['embarazo fuera del útero', 'embarazo-ectopico'],
  ['hemoperitoneo', 'abdomen-hemorragico'],
  ['quiste de ovario roto', 'abdomen-hemorragico'],
  ['torsión de ovario', 'torsion-ovario'],
  ['torsión anexial', 'torsion-ovario'],
  ['dolor de ovarios', 'abdomen-ginecologico'],
  ['dolor pélvico', 'abdomen-ginecologico'],
  ['absceso tuboovárico', 'abdomen-ginecologico'],
  ['embarazada con dolor de panza', 'abdomen-obstetrico'],
  ['rotura uterina', 'abdomen-obstetrico'],
  ['embarazada', 'ginecoobs'],
  ['apendicitis', 'apendicitis'],
  ['diverticulitis', 'diverticulitis'],
  ['no elimina gases', 'oclusion-intestinal'],
  ['obstrucción intestinal', 'oclusion-intestinal'],
  ['isquemia mesentérica', 'isquemia-mesenterica'],
  ['úlcera perforada', 'perforacion-visceral'],
  ['perforación', 'perforacion-visceral'],
  ['aneurisma de aorta', 'aneurisma-aorta'],
  ['bulto en la ingle', 'hernia-complicada'],
  ['abdomen agudo', 'dolor-abdominal'],
  ['ionograma', 'medio-interno'],
  ['sodio', 'hiponatremia'],
  ['sodio alto', 'hipernatremia'],
  ['potasio', 'hiperkalemia'],
  ['potasio bajo', 'hipokalemia'],
  ['calcio alto', 'calcio'],
  ['tetania', 'calcio'],
  ['síndrome de realimentación', 'magnesio-fosforo'],
  // Búsquedas que sumó la versión publicada (18/12), con los ids de esta rama
  ['fiebre en quimioterapia', 'neutropenia-febril'],
  ['hipopotasemia', 'hipokalemia'],
  ['calcio bajo', 'calcio'],
  ['magnesio bajo', 'magnesio-fosforo'],
  ['dolor en fosa ilíaca derecha', 'apendicitis'],
  ['vólvulo', 'oclusion-intestinal'],
  ['neumoperitoneo', 'perforacion-visceral'],
  ['hernia atascada', 'hernia-complicada'],
  ['colangitis', 'colangitis'],
  ['tríada de Charcot', 'colangitis'],
  ['sodio bajo', 'hiponatremia'],
  ['potasio alto', 'hiperkalemia'],
  // Búsquedas que hasta el 25/12 no encontraban nada o abrían otro módulo
  ['parto', 'abdomen-obstetrico'], // abría PCR
  ['hipotermia', 'pcr'], // abría Disnea
  ['golpe de calor', 'fiebre'], // abría TEC
  ['derrame pleural', 'disnea'], // abría ACV
  ['tubo pleural', 'shock'], // abría Abdomen ginecológico
  ['tubo orotraqueal', 'disnea'],
  ['intubación', 'disnea'],
  ['secuencia rápida', 'disnea'], // abría Arritmias
  ['vía aérea', 'disnea'], // abría Colangitis
  ['azúcar alta', 'cad'], // abría Crisis hipertensiva
  ['crisis suprarrenal', 'shock'],
  ['pie diabético', 'celulitis'], // abría Trauma menor
  ['sangre en la orina', 'colico-renal'], // abría Hemorragia digestiva
  ['hemoptisis', 'tep'], // abría Medio interno
  ['tos con sangre', 'tep'],
  ['pierna fría sin pulso', 'tvp'], // abría PCR
  ['isquemia de miembro', 'tvp'], // abría Isquemia mesentérica
  ['parálisis facial', 'acv'], // abría Hipokalemia
  ['trombosis venosa cerebral', 'cefalea'], // abría TVP
  ['sangrado por anticoagulantes', 'hemorragia-digestiva'],
  ['warfarina', 'hemorragia-digestiva'],
  ['abstinencia', 'agitacion'],
  ['delirium tremens', 'agitacion'],
  ['ECG', 'dolor-toracico'],
  ['gripe', 'neumonia'],
  ['hepatitis', 'higado-descompensado'],
  ['hemorroides', 'hemorragia-digestiva'],
  ['prostatitis', 'itu'],
  ['quemadura química', 'ojo-rojo'],
  ['araña de los rincones', 'dermatologia'],
  ['mononucleosis', 'faringoamig'],
  ['hemodiálisis', 'falla-renal'],
  ['cauda equina', 'lumbalgia'],
];

const anyBox = [
  ['NIHSS', 'calc-nihss'],
  ['NEWS2', 'calc-news2'],
  ['score de alerta temprana', 'calc-news2'],
  ['score Oakland', 'calc-oakland'],
  ['PEF', 'calc-pef'],
  ['flujómetro', 'calc-pef'],
  ['gasometría', 'calc-gases'],
  ['EAB', 'calc-gases'],
  ['Blatchford HDA', 'calc-blatchford'],
  ['score de hemorragia digestiva alta', 'calc-blatchford'],
  ['BISAP', 'pancreatitis'],
  ['TWIST', 'escroto-agudo'],
  ['regla canadiense', 'tec'],
  ['qSOFA', 'sepsis'],
];

test('home box: patient and ER words reach the right clinical module first', () => {
  for (const [query, id] of homeBox) assert.equal(top(query, HOME), id, `"${query}"`);
});

test('search modal: scores and their abbreviations reach the calculator, or the module that embeds it', () => {
  for (const [query, id] of anyBox) assert.equal(top(query), id, `"${query}"`);
});

test('"hemorragia digestiva alta/baja" open the module first, not only Score Oakland', () => {
  for (const query of ['hemorragia digestiva alta', 'hemorragia digestiva baja']) {
    const ids = search(index, query).map(r => r.id);
    assert.equal(ids[0], 'hemorragia-digestiva', `"${query}"`);
  }
  assert.ok(search(index, 'hemorragia digestiva baja').some(r => r.id === 'calc-oakland'));
});

test('lower GI bleeding also brings the chief complaint card with «No te olvides»', () => {
  const r = first('rectorragia', HOME);
  assert.equal(r.id, 'hemorragia-digestiva');
  assert.ok(r.dontMiss.some(d => d.label === 'Shock hemorrágico'));
});

test('«No te olvides» order for testicular and abdominal pain (only the first 4 are shown)', () => {
  assert.deepEqual(first('dolor testicular', HOME).dontMiss.map(d => d.label),
    ['Gangrena de Fournier', 'Hernia inguinal estrangulada', 'Cólico renal (dolor referido)', 'Aneurisma de aorta abdominal']);
  assert.deepEqual(first('dolor abdominal', HOME).dontMiss.map(d => d.label),
    ['Embarazo ectópico', 'Aneurisma de aorta', 'Isquemia mesentérica', 'Torsión testicular']);
});

test('a drug name brings the drug reference in the home box and in the search modal', () => {
  const asHome = { kinds: ['mod', 'ref'] }; // js/home.js
  for (const query of ['amiodarona', 'morfina', 'vancomicina', 'fentanilo', 'Lasix']) {
    assert.ok(search(index, query, asHome).some(r => r.id === 'drogas'), `"${query}"`);
    assert.ok(search(index, query).some(r => r.id === 'drogas'), `"${query}"`);
  }
});

test('every drug of the reference is a search word', () => {
  const words = meta.drogas.keywords.map(k => k.toLowerCase());
  for (const cat of read('content/drugs/index.json').categories) {
    for (const d of read(`content/drugs/${cat}.json`).drugs) {
      const name = d.name.replace(/<[^>]+>/g, ' ').split(/[(/,+]/)[0].trim().toLowerCase();
      assert.ok(words.some(w => name.startsWith(w) || w.startsWith(name)), d.name);
    }
  }
});
