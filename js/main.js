// App entry point: wires together the sidebar, search, theme, router, and
// PWA install prompt. Everything here uses addEventListener + data attributes
// (no inline onclick) — see legacy-bridge.js for the one place old-style
// handlers are still needed, scoped to unmodified extracted content.
import { runSplash } from './splash.js';
import { installLegacyBridge } from './legacy-bridge.js';
import { renderSidebar, filterSidebar } from './sidebar.js';
import { buildSearchIndex } from './search-engine.js';
import { initSearch } from './search.js';
import { initTheme } from './theme.js';
import { initRouter, goTo, currentId, reloadOnNextView } from './router.js';
import { pintarFranja } from './franja.js';

runSplash();
installLegacyBridge();

const sidebarEl = document.getElementById('sidebar');
const sbScroll = document.getElementById('sb-scroll');
const screen = document.getElementById('screen');
const bcCur = document.getElementById('bc-cur');
const bcSep = document.getElementById('bc-sep');

async function boot() {
  const [meta, motivos] = await Promise.all([
    fetch('content/meta.json').then(r => r.json()),
    loadMotivos(),
  ]);
  // One index for the home search box, the search modal and the sidebar filter.
  const searchIndex = buildSearchIndex(meta, motivos);

  renderSidebar(sbScroll, meta);
  sbScroll.addEventListener('click', e => {
    const item = e.target.closest('.sb-item');
    if (item) goTo(item.dataset.view);
  });

  document.getElementById('sb-filter-inp').addEventListener('input', e => filterSidebar(sbScroll, e.target.value, searchIndex));
  document.getElementById('bc-root').addEventListener('click', () => goTo('home'));

  initTheme(document.getElementById('theme-btn'));

  initSearch({
    modal: document.getElementById('search-modal'),
    input: document.getElementById('s-inp'),
    results: document.getElementById('s-results'),
    openBtn: document.getElementById('tb-search-btn'),
    kbdHint: document.getElementById('tb-kbd-hint'),
    index: searchIndex,
    onNavigate: goTo,
  });

  initSidebarToggle();
  initInstallPrompt();
  initScrollFab();
  registerServiceWorker();

  if (window.innerWidth > 768) {
    document.getElementById('tb-kbd-hint').style.display = 'inline';
  }

  initRouter({
    meta,
    searchIndex,
    sidebarEl: sbScroll,
    screenEl: screen,
    bcCurEl: bcCur,
    bcSepEl: bcSep,
    onNavigate: () => {
      if (window.innerWidth <= 768) closeSidebar();
    },
  });
}

// Chief complaints add synonyms and the «No te olvides» line to the search.
// If the file can't load, search keeps working with titles and keywords.
async function loadMotivos() {
  try {
    const res = await fetch('content/motivos.json');
    return res.ok ? await res.json() : [];
  } catch (err) {
    console.warn('content/motivos.json no disponible:', err.message);
    return [];
  }
}

function initSidebarToggle() {
  const openBtn = document.getElementById('ham-btn');
  const overlay = document.getElementById('sb-overlay');
  openBtn.addEventListener('click', () => {
    sidebarEl.classList.add('open');
    overlay.classList.add('open');
    pintarFranja();
  });
  overlay.addEventListener('click', closeSidebar);
}
function closeSidebar() {
  sidebarEl.classList.remove('open');
  document.getElementById('sb-overlay').classList.remove('open');
  pintarFranja();
}

function initScrollFab() {
  const fab = document.getElementById('fab-top');
  screen.addEventListener('scroll', () => {
    fab.classList.toggle('visible', screen.scrollTop > 300);
  });
  fab.addEventListener('click', () => screen.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initInstallPrompt() {
  let deferredPrompt = null;
  const btn = document.getElementById('btn-install');
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    btn.classList.add('visible');
  });
  window.addEventListener('appinstalled', () => {
    btn.classList.remove('visible');
    deferredPrompt = null;
  });
  btn.addEventListener('click', () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => { deferredPrompt = null; });
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data !== 'version-nueva') return;
    e.ports[0]?.postMessage('ok');
    reloadWhenItLosesNothing();
  });
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log('SW: El Libro de Guardia registrado'))
    .catch(e => console.warn('SW no disponible:', e.message));
}

// A new version took over while the app was open (sw.js says so). Reloading
// right then would empty a half-filled calculator or cut the RCP assistant, so
// the page waits: it reloads when the user opens another view, or on coming
// back after a while (never on the RCP assistant).
const A_WHILE = 60 * 60 * 1000;
let hiddenAt = 0;
function reloadWhenItLosesNothing() {
  reloadOnNextView();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > A_WHILE && currentId() !== 'rcp-asistente') location.reload();
  });
}

boot();
