// Renders the sidebar from content/meta.json instead of ~400 lines of
// hand-duplicated markup — this is also what fixes the pre-existing bug
// where 8 modules were only in the sidebar HTML and not in the old META
// object (invisible to search): now there's exactly one source of truth.
import { search } from './search-engine.js';

const BADGE_LABEL = { crit: 'CRIT', calc: 'CALC', ref: 'REF' };

// Sections that are always open and have no toggle: the way home and the
// emergencies have to be one tap away. Every other section starts folded and
// opens when its heading is tapped; the choice is remembered on the device.
const isFixed = category => category === 'Inicio' || category.includes('Emergencias');
const OPEN_KEY = 'ldg-sidebar-open';

function readOpen() {
  try { return new Set(JSON.parse(localStorage.getItem(OPEN_KEY) ?? '[]')); } catch { return new Set(); }
}
function writeOpen(open) {
  try { localStorage.setItem(OPEN_KEY, JSON.stringify([...open])); } catch { /* storage disabled: sections just start folded next time */ }
}

export function renderSidebar(container, meta) {
  const open = readOpen();
  let html = '';
  let lastCategory = null;
  for (const [id, m] of Object.entries(meta)) {
    if (m.category !== lastCategory) {
      if (lastCategory !== null) html += '</div></div><div class="sb-div"></div>';
      const cat = escapeHtml(m.category);
      if (isFixed(m.category)) {
        html += `<div class="sb-section"><div class="sb-section-lbl">${cat}</div><div class="sb-section-items">`;
      } else {
        const isOpen = open.has(m.category);
        html += `<div class="sb-section${isOpen ? '' : ' collapsed'}" data-cat="${cat}">` +
          `<button type="button" class="sb-section-lbl sb-section-btn" aria-expanded="${isOpen}">` +
          `<span>${cat}</span><span class="sb-chev" aria-hidden="true">›</span></button><div class="sb-section-items">`;
      }
      lastCategory = m.category;
    }
    const badge = m.badge ? `<span class="sb-badge b-${m.badge}">${BADGE_LABEL[m.badge] || m.badge.toUpperCase()}</span>` : '';
    const sub = m.sub ? `<div class="sb-item-sub">${m.sub}</div>` : '';
    html += `<div class="sb-item" data-view="${id}">` +
      `<span class="sb-item-ico">${m.icon}</span>` +
      `<div class="sb-item-txt"><div class="sb-item-name">${m.title}</div>${sub}</div>` +
      badge +
      `</div>`;
  }
  html += '</div></div>';
  container.innerHTML = html;
  container.addEventListener('click', e => {
    const btn = e.target.closest('.sb-section-btn');
    if (!btn) return;
    const section = btn.parentElement;
    const nowOpen = section.classList.toggle('collapsed') === false;
    btn.setAttribute('aria-expanded', String(nowOpen));
    const saved = readOpen();
    if (nowOpen) saved.add(section.dataset.cat); else saved.delete(section.dataset.cat);
    writeOpen(saved);
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Marks the module on screen and unfolds its section, so the reader always
// sees where they are in the menu.
export function setActiveSidebarItem(container, id) {
  container.querySelectorAll('.sb-item').forEach(el => el.classList.toggle('active', el.dataset.view === id));
  const section = container.querySelector(`.sb-section .sb-item[data-view="${CSS.escape(id)}"]`)?.closest('.sb-section');
  if (section?.classList.contains('collapsed')) {
    section.classList.remove('collapsed');
    section.querySelector('.sb-section-btn')?.setAttribute('aria-expanded', 'true');
  }
}

// Which sidebar entries a query shows, best match first. Same engine as the
// home and the search modal (synonyms, typos); entries whose own name contains
// the text come after, so nothing that matched by name is lost.
// `items` is [{ id, name }] in menu order.
export function rankSidebar(query, index, items) {
  const q = plain(query);
  if (!q) return null;
  const known = new Set(items.map(it => it.id));
  const ids = index ? (search(index, query) ?? []).map(r => r.id).filter(id => known.has(id)) : [];
  const seen = new Set(ids);
  for (const it of items) {
    if (!seen.has(it.id) && plain(it.name).includes(q)) { ids.push(it.id); seen.add(it.id); }
  }
  return ids;
}

function plain(text) {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// While there is text in the box the menu is replaced by one flat list of
// results, in order of relevance: no category headings from sections that
// have nothing to show. Clearing the box brings the full menu back.
export function filterSidebar(container, query, index) {
  let box = container.querySelector('.sb-results');
  const all = [...container.querySelectorAll('.sb-section .sb-item')];
  const ids = rankSidebar(query, index, all.map(el => ({ id: el.dataset.view, name: el.querySelector('.sb-item-name')?.textContent ?? '' })));
  if (!ids) {
    box?.remove();
    container.classList.remove('filtering');
    return;
  }
  if (!box) {
    box = document.createElement('div');
    box.className = 'sb-results';
    container.prepend(box);
  }
  const byId = new Map(all.map(el => [el.dataset.view, el]));
  const label = document.createElement('div');
  label.className = 'sb-section-lbl';
  label.textContent = ids.length ? (ids.length === 1 ? '1 resultado' : `${ids.length} resultados`) : 'Sin resultados';
  box.replaceChildren(label, ...ids.map(id => byId.get(id).cloneNode(true)));
  if (!ids.length) {
    const hint = document.createElement('div');
    hint.className = 'sb-noresults';
    hint.textContent = 'Probá con otra palabra o con el motivo de consulta.';
    box.append(hint);
  }
  container.classList.add('filtering');
  container.scrollTop = 0;
}
