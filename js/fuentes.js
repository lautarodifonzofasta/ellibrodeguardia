// The sources of a module take one row at its end, «Fuentes», and unfold when
// it's tapped: open, they filled the screen under every module. The module's
// own HTML is left untouched. It brings them in one or more paragraphs
// (.src-line), sometimes inside its last card: they all go together, with the
// same text. The one that backs a score halfway down (BISAP, in Pancreatitis)
// stays next to its score.

/** Is there nothing after this paragraph, other than more sources? */
export function isAtTheEnd(p, container) {
  for (let x = p; x && x !== container; x = x.parentElement) {
    for (let y = x.nextElementSibling; y; y = y.nextElementSibling) {
      if (!y.classList.contains('src-line')) return false;
    }
  }
  return true;
}

// The box is the last thing on the page, so there's usually no room under it:
// the screen follows it while it unfolds, without losing its title.
function follow(box) {
  const screen = box.closest('#screen');
  if (!screen) return;
  const end = performance.now() + 420;
  const step = () => {
    if (!box.classList.contains('open')) return;
    const b = box.getBoundingClientRect(), s = screen.getBoundingClientRect();
    const missing = Math.min(b.bottom + 44 - s.bottom, b.top - s.top - 16);
    if (missing > 0) screen.scrollTop += missing;
    if (performance.now() < end) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function foldSources(container) {
  const lines = [...container.querySelectorAll('.src-line')].filter(p => isAtTheEnd(p, container));
  if (!lines.length) return;
  const box = document.createElement('section');
  box.className = 'src-box';
  box.innerHTML = '<button type="button" class="src-btn" aria-expanded="false">Fuentes</button><div class="src-fold"><div></div></div>';
  const [button, fold] = box.children;
  fold.firstElementChild.append(...lines);
  button.addEventListener('click', () => {
    const open = box.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
    if (open) follow(box);
  });
  container.append(box);
}
