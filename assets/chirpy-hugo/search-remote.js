/**
 * Beyond upstream (opt-in, `params.search.backend = "remote"`): the search
 * box asks a search service instead of downloading search.json.
 *
 * Contract of the API (GET `<api>?q=…&limit=…`, JSON):
 *   { total, more_url?, results: [{ title, title_html?, url, snippet_html?,
 *     date?, category?, tags?, kind? }] }
 * `title_html` and `snippet_html` must already be HTML-escaped by the service
 * (only <mark> is expected); everything else is inserted as text.
 *
 * - Topbar box (#search-input): instant results in #search-results with the
 *   upstream result markup; Enter opens the full results page.
 * - Panel box (#panel-search): a GET form to the results page; instant
 *   results listed under it.
 */
const cfg = document.getElementById('search-remote');
const API = cfg.dataset.api;
const PAGE = cfg.dataset.page;
const LIMIT = parseInt(cfg.dataset.limit || '8', 10);
const T = {
  more: cfg.dataset.more || 'See all results',
  none: cfg.dataset.none || 'No results found.'
};

window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };

/** "2026-11-11" in the page language ("11 nov 2026"); the input if unparsable. */
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  try {
    return d.toLocaleDateString(document.documentElement.lang || undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

const pageURL = (q) => `${PAGE}?q=${encodeURIComponent(q)}&from=blog`;

function el(tag, attrs = {}, text) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Allow only <mark> from the service's pre-escaped HTML. */
function marked(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html || '';
  const out = document.createDocumentFragment();
  const walk = (node, into) => {
    for (const c of node.childNodes) {
      if (c.nodeType === Node.TEXT_NODE) into.append(c.textContent);
      else if (c.nodeType === Node.ELEMENT_NODE) {
        if (c.tagName === 'MARK') {
          const m = el('mark');
          walk(c, m);
          into.append(m);
        } else {
          walk(c, into);
        }
      }
    }
  };
  walk(tpl.content, out);
  return out;
}

const cache = new Map();
let ctrl = null;

async function query(q, limit) {
  const key = `${limit}|${q}`;
  if (cache.has(key)) return cache.get(key);
  if (ctrl) ctrl.abort();
  ctrl = new AbortController();
  const r = await fetch(`${API}?q=${encodeURIComponent(q)}&limit=${limit}`, { signal: ctrl.signal });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = await r.json();
  cache.set(key, data);
  return data;
}

// Record a query once the reader stops typing, and clicks on results.
let trackTimer = 0;
function trackQuery(q, total, where) {
  clearTimeout(trackTimer);
  trackTimer = setTimeout(() => {
    plausible('Search', { props: { query: q.toLowerCase().slice(0, 100), results: String(total), page: '1', source: where } });
  }, 1500);
}
function trackClick(q, pos, url, where) {
  plausible('Search click', { props: { query: q.toLowerCase().slice(0, 100), position: String(pos), url, source: where } });
}

function debounce(fn, ms) {
  let t = 0;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/* ── Topbar box: upstream result markup in #search-results ── */
const topInput = document.getElementById('search-input');
const topResults = document.getElementById('search-results');

function renderTop(data, q) {
  topResults.textContent = '';
  if (!data.results.length) {
    topResults.append(el('p', { class: 'mt-5' }, T.none));
    return;
  }
  data.results.forEach((h, i) => {
    const art = el('article', { class: 'px-1 px-sm-2 px-lg-4 px-xl-0' });
    const header = el('header');
    const h2 = el('h2');
    const a = el('a', { href: h.url });
    a.append(h.title_html ? marked(h.title_html) : h.title);
    a.addEventListener('click', () => trackClick(q, i + 1, h.url, 'blog'));
    h2.append(a);
    header.append(h2);
    const meta = el('div', { class: 'post-meta d-flex flex-column flex-sm-row text-muted mt-1 mb-1' });
    if (h.category) {
      const c = el('div', { class: 'me-sm-4' });
      c.append(el('i', { class: 'far fa-folder fa-fw' }), h.category);
      meta.append(c);
    }
    if (h.tags && h.tags.length) {
      const t = el('div');
      t.append(el('i', { class: 'fa fa-tag fa-fw' }), h.tags.join(', '));
      meta.append(t);
    }
    header.append(meta);
    art.append(header);
    const p = el('p');
    p.append(marked(h.snippet_html));
    art.append(p);
    topResults.append(art);
  });
  if (data.total > data.results.length) {
    const more = el('div', { class: 'search-more' });
    more.append(el('a', { href: pageURL(q) }, `${T.more} (${data.total})`));
    topResults.append(more);
  }
}

if (topInput && topResults) {
  const run = debounce(async () => {
    const q = topInput.value.trim();
    if (q.length < 2) {
      topResults.textContent = '';
      return;
    }
    try {
      const data = await query(q, LIMIT);
      if (topInput.value.trim() !== q) return;
      renderTop(data, q);
      trackQuery(q, data.total, 'blog');
    } catch (e) {
      if (e.name !== 'AbortError') {
        topResults.textContent = '';
        const p = el('p', { class: 'mt-5' });
        p.append(el('a', { href: pageURL(q) }, `${T.more} →`));
        topResults.append(p);
      }
    }
  }, 180);
  topInput.addEventListener('input', run);
  topInput.addEventListener('keydown', (e) => {
    const q = topInput.value.trim();
    if (e.key === 'Enter' && q) {
      e.preventDefault();
      location.href = pageURL(q);
    }
  });
}

/* ── Panel box: list under the form ── */
const panel = document.getElementById('panel-search');
if (panel) {
  const input = panel.querySelector('input[name="q"]');
  const box = document.getElementById('panel-search-results');
  let items = [];
  let active = -1;

  const close = () => {
    box.hidden = true;
    box.textContent = '';
    items = [];
    active = -1;
    input.setAttribute('aria-expanded', 'false');
  };
  const select = (i) => {
    items.forEach((a, j) => a.setAttribute('aria-selected', j === i ? 'true' : 'false'));
    active = i;
  };

  const render = (data, q) => {
    box.textContent = '';
    items = [];
    if (!data.results.length) {
      box.append(el('p', { class: 'empty' }, T.none));
    } else {
      const ol = el('ol', { role: 'listbox' });
      data.results.slice(0, 5).forEach((h, i) => {
        const li = el('li');
        const a = el('a', { href: h.url, role: 'option', 'aria-selected': 'false' });
        const t = el('span', { class: 't' });
        t.append(h.title_html ? marked(h.title_html) : h.title);
        a.append(t);
        if (h.date || h.category) a.append(el('span', { class: 'd' }, [fmtDate(h.date), h.category].filter(Boolean).join(' · ')));
        a.addEventListener('click', () => trackClick(q, i + 1, h.url, 'blog-panel'));
        li.append(a);
        ol.append(li);
        items.push(a);
      });
      box.append(ol);
    }
    box.append(el('a', { class: 'more', href: pageURL(q) }, data.total ? `${T.more} (${data.total}) →` : `${T.more} →`));
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };

  const run = debounce(async () => {
    const q = input.value.trim();
    if (q.length < 2) return close();
    try {
      const data = await query(q, LIMIT);
      if (input.value.trim() !== q) return;
      render(data, q);
      trackQuery(q, data.total, 'blog-panel');
    } catch (e) {
      if (e.name !== 'AbortError') close();
    }
  }, 180);

  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      select((active + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      select(active <= 0 ? items.length - 1 : active - 1);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      items[active].click();
      location.href = items[active].href;
    } else if (e.key === 'Escape') {
      close();
    }
  });
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target)) close();
  });
}
