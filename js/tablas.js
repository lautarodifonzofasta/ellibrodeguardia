// On a phone, a table wider than the screen hides its last columns with
// nothing to say so: in «Drogas de emergencia» the hidden one was
// «Precaución». Tables that don't fit are read one row at a time, each cell
// under the name of its column. The ones that compare things (their first
// header is empty) and the ones with merged cells keep sliding sideways, with
// the first column fixed and a line that says there is more.
//
// Only tables that don't fit change; the rest, and every wider screen, stay
// as they were. The styles are in css/responsive.css.
const NARROW = 600; // px available for the table: a phone, upright or turned

let observer = null;
const measured = new WeakMap(); // wrapper → width it was last measured at

export function kindOfTable(headers, hasMergedCells) {
  if (hasMergedCells || headers.length < 2 || !headers[0]) return 'tbl-comp';
  return 'tbl-ficha';
}

function fit(wrap) {
  const table = wrap.querySelector(':scope > table.tbl');
  const width = wrap.clientWidth; // 0 while its tab is closed
  if (!table || !width || measured.get(wrap) === width) return;
  measured.set(wrap, width);
  table.classList.remove('tbl-ficha', 'tbl-comp');
  wrap.classList.remove('tbl-sigue');
  if (width > NARROW || wrap.scrollWidth <= width + 1) return;
  const headers = [...table.querySelectorAll(':scope > thead > tr:last-child > th')].map(th => th.textContent.trim());
  const kind = kindOfTable(headers, Boolean(table.querySelector('[colspan], [rowspan]')));
  table.classList.add(kind);
  if (kind === 'tbl-comp') {
    wrap.classList.toggle('tbl-sigue', wrap.scrollWidth > wrap.clientWidth + 1);
    return;
  }
  table.querySelectorAll(':scope > tbody > tr').forEach(row => {
    [...row.children].forEach((cell, i) => { if (i && headers[i]) cell.dataset.th = headers[i]; });
  });
}

// Tables inside a closed tab have no width yet: the observer runs again when
// the tab opens, and when the phone is turned.
export function fitTables(root) {
  observer?.disconnect();
  observer = null;
  const wraps = root.querySelectorAll('.tbl-wrap');
  if (!wraps.length || typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(entries => entries.forEach(e => fit(e.target)));
  wraps.forEach(wrap => observer.observe(wrap));
  // On a first visit the fonts can arrive after the first measure.
  document.fonts?.ready.then(() => wraps.forEach(wrap => { measured.delete(wrap); fit(wrap); }));
}
