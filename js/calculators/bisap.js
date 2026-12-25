// ══════════════════════════════════════════════
//  BISAP — Pancreatitis aguda (Wu et al., Gut 2008)
//  Funciones globales: calcBISAP, copyBISAP, resetBISAP
// ══════════════════════════════════════════════
// The author's script; the three functions are exported and registered as
// globals by js/legacy-bridge.js (content/modules/pancreatitis.html calls them
// from inline handlers, like its siblings).
// Mortality per Wu 2008: <1% with 0–1 points, ~2% with 2, from about 5% with 3
// to more than 20% with 5. Low risk is only stated once urea/BUN and age are
// entered: blank fields used to count as normal and read "bajo riesgo".

const UREA_PER_BUN = 2.14; // urea (mg/dL) = BUN (mg/dL) × 2,14

function $(id) { return document.getElementById(id); }
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a.join('');

function setPt(id, on) {
  const el = $(id);
  if (el) el.classList.toggle('on', !!on);
}

export function calcBISAP() {
  if (!$('bisap-score')) return;
  const found = [];

  // B — urea/BUN
  const raw = parseFloat(($('bisap-bun-val').value || '').replace(',', '.'));
  const unit = $('bisap-bun-unit').value;
  // Below 5 mg/dL of urea (2 of BUN) the value is almost surely in g/L, as many
  // Argentine labs report it: not scored, so it cannot read as normal.
  const gPerL = !isNaN(raw) && raw >= 0 && raw < (unit === 'urea' ? 5 : 2);
  const bun = isNaN(raw) || raw < 0 || gPerL ? null : (unit === 'urea' ? raw / UREA_PER_BUN : raw);
  const b = bun !== null && bun > 25;
  if (b) found.push(unit === 'urea' ? 'urea ' + raw + ' mg/dL' : 'BUN ' + raw + ' mg/dL');

  // I — sensorio
  const i = $('bisap-i').checked;
  if (i) found.push('sensorio alterado');

  // S — SIRS
  const sirsN = document.querySelectorAll('.bisap-sirs-c:checked').length;
  const s = sirsN >= 2;
  $('bisap-sirs-count').textContent = sirsN + ' de 4 criterios';
  if (s) found.push('SIRS ' + sirsN + '/4');

  // A — edad
  const ageRaw = parseInt($('bisap-age').value, 10);
  const age = ageRaw >= 0 && ageRaw <= 120 ? ageRaw : NaN;
  const a = !isNaN(age) && age > 60;
  if (a) found.push('edad ' + age);

  // P — derrame
  const p = $('bisap-p').checked;
  if (p) found.push('derrame pleural');

  setPt('bisap-pt-b', b); setPt('bisap-pt-i', i); setPt('bisap-pt-s', s);
  setPt('bisap-pt-a', a); setPt('bisap-pt-p', p);

  const score = [b, i, s, a, p].filter(Boolean).length;
  const hi = score >= 3;
  const reviewed = !$('bisap-rev') || $('bisap-rev').checked;
  const missing = [bun === null && (gPerL ? 'urea/BUN en mg/dL (¿está en g/L? multiplicá por 100)' : 'urea/BUN'), isNaN(age) && 'edad', !reviewed && 'revisar sensorio, SIRS y derrame'].filter(Boolean);
  const pending = !hi && missing.length > 0;
  const lowMort = score <= 1 ? '<1%' : '~2%';
  $('bisap-score').textContent = pending ? '—' : score;
  $('bisap-risk').textContent = hi
    ? 'Alto riesgo · mortalidad desde 5% con 3 puntos hasta más de 20% con 5'
    : pending ? 'Falta ' + listOf(missing) : 'Bajo riesgo · mortalidad ' + lowMort;
  const out = $('bisap-out');
  out.classList.toggle('hi', hi);
  out.classList.toggle('lo', !hi && !pending);

  const detail = found.length ? ' (' + found.join(', ') + ')' : '';
  $('bisap-line').textContent = pending
    ? 'BISAP incompleto: falta ' + listOf(missing) + '.'
    : 'BISAP ' + score + '/5' + detail + ' — ' +
      (hi ? 'alto riesgo de mortalidad hospitalaria (desde 5% con 3 puntos hasta más de 20% con 5).'
          : 'bajo riesgo (mortalidad ' + lowMort + ').');
}

export function copyBISAP(btn) {
  const txt = $('bisap-line').textContent;
  const done = () => {
    const old = btn.textContent;
    btn.textContent = 'Copiado';
    setTimeout(() => { btn.textContent = old; }, 1500);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(txt).then(done).catch(fallback);
  } else { fallback(); }
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
}

export function resetBISAP() {
  $('bisap-bun-val').value = '';
  $('bisap-age').value = '';
  $('bisap-i').checked = false;
  $('bisap-p').checked = false;
  if ($('bisap-rev')) $('bisap-rev').checked = false;
  document.querySelectorAll('.bisap-sirs-c').forEach(c => { c.checked = false; });
  calcBISAP();
}
