// Registry mapping a calculator's view id (matches content/calculators/<id>.json
// and content/meta.json) to its pure scoring-interpretation function.
// A calculator can also live only inside a content module, with no meta.json
// entry of its own: calc-tac-craneo is embedded in content/modules/tec.html
// via <div data-calculator="calc-tac-craneo"> (mounted by js/router.js),
// calc-qsofa in content/modules/sepsis.html, and calc-twist in
// content/modules/escroto-agudo.html. Also embedded: calc-air and calc-alvarado
// (apendicitis), calc-mascc and calc-cisne (neutropenia-febril), calc-spesi and
// calc-wells-tep (tep), calc-bwps (tiroides) and calc-psi (the calc-psi module);
// calc-scorten (farmacodermias), calc-mcisaac (faringoamig), calc-ottawa-tobillo and
// calc-ottawa-rodilla (trauma-menor), calc-tokio-dx and calc-tokio-grado (colangitis),
// calc-rose (sincope) and calc-cam (delirium). Menu calculators embedded too: calc-curb65
// (neumonia), calc-heart (dolor-toracico), calc-chads (arritmias), calc-wells-tvp (tvp),
// calc-gcs (tec).
import { interpret as gcs } from './calc-gcs.js';
import { interpret as sofa } from './calc-sofa.js';
import { interpret as wellsTep } from './calc-wells-tep.js';
import { interpret as curb65 } from './calc-curb65.js';
import { interpret as twist } from './calc-twist.js';
import { interpret as heart } from './calc-heart.js';
import { interpret as chads } from './calc-chads.js';
import { interpret as wellsTvp } from './calc-wells-tvp.js';
import { interpret as blatchford } from './calc-blatchford.js';
import { interpret as tacCraneo } from './calc-tac-craneo.js';
import { interpret as qsofa } from './calc-qsofa.js';
import { interpret as nihss } from './calc-nihss.js';
import { interpret as news2 } from './calc-news2.js';
import { interpret as oakland } from './calc-oakland.js';
import { compute as pef } from './calc-pef.js';
import { compute as gases } from './calc-gases.js';
import { interpret as air } from './calc-air.js';
import { interpret as alvarado } from './calc-alvarado.js';
import { interpret as mascc } from './calc-mascc.js';
import { interpret as cisne } from './calc-cisne.js';
import { interpret as spesi } from './calc-spesi.js';
import { interpret as bwps } from './calc-bwps.js';
import { compute as psi } from './calc-psi.js';
import { compute as sodio } from './calc-sodio.js';
import { interpret as scorten } from './calc-scorten.js';
import { interpret as mcisaac } from './calc-mcisaac.js';
import { interpret as ottawaTobillo } from './calc-ottawa-tobillo.js';
import { interpret as ottawaRodilla } from './calc-ottawa-rodilla.js';
import { interpret as tokioDx } from './calc-tokio-dx.js';
import { interpret as tokioGrado } from './calc-tokio-grado.js';
import { interpret as rose } from './calc-rose.js';
import { interpret as cam } from './calc-cam.js';
import { compute as sodio } from './calc-sodio.js';

export const SCORED_CALCULATORS = {
  'calc-gcs': gcs,
  'calc-sofa': sofa,
  'calc-wells-tep': wellsTep,
  'calc-curb65': curb65,
  'calc-twist': twist,
  'calc-heart': heart,
  'calc-chads': chads,
  'calc-wells-tvp': wellsTvp,
  'calc-blatchford': blatchford,
  'calc-tac-craneo': tacCraneo,
  'calc-qsofa': qsofa,
  'calc-nihss': nihss,
  'calc-news2': news2,
  'calc-oakland': oakland,
  'calc-air': air,
  'calc-alvarado': alvarado,
  'calc-mascc': mascc,
  'calc-cisne': cisne,
  'calc-spesi': spesi,
  'calc-bwps': bwps,
  'calc-scorten': scorten,
  'calc-mcisaac': mcisaac,
  'calc-ottawa-tobillo': ottawaTobillo,
  'calc-ottawa-rodilla': ottawaRodilla,
  'calc-tokio-dx': tokioDx,
  'calc-tokio-grado': tokioGrado,
  'calc-rose': rose,
  'calc-cam': cam,
};

// Free-input calculators rendered by js/calculators/form-engine.js: the JSON
// lists the fields ("form": true) and compute(values) returns the verdict.
export const FORM_CALCULATORS = {
  'calc-pef': pef,
  'calc-gases': gases,
  'calc-psi': psi,
  'calc-sodio': sodio,
};
