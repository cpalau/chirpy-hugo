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

/* ── Search page (layout "search", B32) ──────────────────────────────────
   Reads q, page and the filters from the URL, asks the API with facets and
   renders the results with the home list's card markup, so they look like
   the rest of the site. Filters and pages are plain links: the back button
   and shared URLs just work. */
const searchPage = document.getElementById('search-page');
if (searchPage) {
  const L = Object.assign({
    results: 'results', result: 'result', all: 'All', posts: 'Posts', newsletters: 'Newsletters',
    relevance: 'Relevance', recent: 'Most recent', category: 'Category', year: 'Year', tags: 'Tags',
    showing: 'Showing results for', only: 'Search only for', nothing: 'Nothing found for',
    nothinghint: 'Try fewer words, or the name of the tool or command as it is written.',
    didyoumean: 'Did you mean', relaxed: 'No post has every word: these have at least one.',
    alsoin: 'also in', code: 'Code', terminal: 'Terminal recording', image: 'Image', updated: 'updated',
    minutes: 'min', newsletter: 'newsletter', remove: 'Remove filter', error: 'The search is not answering right now. Try again in a minute.',
    intro: 'Search {articles} posts, {code} code blocks and {casts} terminal recordings.', examples: 'Try',
    where_code: 'code', where_terminal: 'terminal', where_images: 'images'
  }, JSON.parse(cfg.dataset.labels || '{}'));

  const params = new URLSearchParams(location.search);
  const q = (params.get('q') || '').trim();
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const form = searchPage.querySelector('.search-page-form');
  const input = form.querySelector('input[name="q"]');
  const status = document.getElementById('search-page-status');
  const filters = document.getElementById('search-page-filters');
  const list = document.getElementById('post-list');
  const pager = document.getElementById('search-page-pager');
  const intro = document.getElementById('search-page-intro');
  const fmtN = (n) => Number(n).toLocaleString(document.documentElement.lang || undefined);

  input.value = q;
  // Keep the filters when the query changes from this page's form.
  for (const k of ['kind', 'sort']) {
    if (params.get(k)) form.append(el('input', { type: 'hidden', name: k, value: params.get(k) }));
  }

  /** URL of this page with some parameters changed ('' removes one). */
  const link = (changes) => {
    const p = new URLSearchParams(params);
    p.delete('from');
    if (!('page' in changes)) p.delete('page');
    for (const [k, v] of Object.entries(changes)) {
      if (v === '' || v === null) p.delete(k);
      else p.set(k, v);
    }
    return `${location.pathname}?${p}`;
  };

  const examples = () => {
    const words = (searchPage.dataset.examples || '').split('|').filter(Boolean);
    if (!words.length) return null;
    const box = el('div', { class: 'search-page-examples' });
    box.append(el('span', {}, L.examples));
    for (const w of words) box.append(el('a', { class: 'post-tag btn btn-outline-primary', href: `${location.pathname}?q=${encodeURIComponent(w)}` }, w));
    return box;
  };

  const notice = (text, a, small) => {
    const p = el('p', { class: 'search-page-notice' });
    p.append(text);
    if (a) {
      p.append(' ');
      p.append(a);
    }
    if (small) {
      p.append(el('br'));
      p.append(small);
    }
    status.append(p);
  };

  function chip(label, count, href, active) {
    const a = el('a', { class: `post-tag btn btn-outline-primary${active ? ' active' : ''}`, href });
    if (active) a.setAttribute('aria-current', 'true');
    a.append(label);
    if (count !== undefined) a.append(el('span', { class: 'count' }, String(count)));
    return a;
  }

  function renderFilters(data) {
    filters.textContent = '';
    const f = data.facets || {};
    const kinds = f.kinds || {};
    const total = Object.values(kinds).reduce((a, b) => a + b, 0);
    const tabs = el('div', { class: 'search-page-tabs' });
    const kind = params.get('kind') || '';
    const tab = (label, value, n) => {
      const a = el('a', { href: link({ kind: value }) }, label);
      if (n !== undefined && !kind) a.append(el('span', { class: 'count' }, fmtN(n)));
      if (kind === value) a.setAttribute('aria-current', 'page');
      return a;
    };
    tabs.append(tab(L.all, '', total), tab(L.posts, 'post', kinds.post || 0), tab(L.newsletters, 'newsletter', kinds.newsletter || 0));
    const sort = params.get('sort') || '';
    const sorts = el('span', { class: 'sorts' });
    for (const [label, value] of [[L.relevance, ''], [L.recent, 'date']]) {
      const a = el('a', { href: link({ sort: value }) }, label);
      if (sort === value) a.setAttribute('aria-current', 'page');
      sorts.append(a);
    }
    tabs.append(sorts);
    filters.append(tabs);

    const group = (title, key, values, max) => {
      const current = params.get(key) || '';
      if (!values || (!values.length && !current)) return;
      const row = el('div', { class: 'search-page-facet' });
      row.append(el('span', { class: 'facet-title' }, title));
      const seen = new Set();
      for (const v of values.slice(0, max)) {
        seen.add(v.value);
        row.append(chip(v.value, v.count, link({ [key]: current === v.value ? '' : v.value }), current === v.value));
      }
      if (current && !seen.has(current)) row.append(chip(current, undefined, link({ [key]: '' }), true));
      filters.append(row);
    };
    group(L.category, 'cat', f.categories, 8);
    group(L.year, 'year', f.years, 8);
    group(L.tags, 'tag', f.tags, 12);
    filters.hidden = false;
  }

  function card(h, pos) {
    const art = el('article', { class: 'card-wrapper card' });
    const a = el('a', { href: h.url, class: 'post-preview row g-0 flex-md-row-reverse' });
    a.addEventListener('click', () => trackClick(q, (page - 1) * 10 + pos, h.url, 'buscador'));
    let col = '12';
    if (h.cover) {
      const pic = el('div', { class: 'col-md-5' });
      const box = el('div', { class: 'preview-img' });
      box.append(el('img', { src: h.cover, alt: '', width: '480', height: '270', loading: 'lazy', decoding: 'async' }));
      pic.append(box);
      a.append(pic);
      col = '7';
    }
    const c = el('div', { class: `col-md-${col}` });
    const body = el('div', { class: 'card-body d-flex flex-column' });
    const title = el('h2', { class: 'card-title my-2 mt-md-0' });
    title.append(h.title_html ? marked(h.title_html) : h.title);
    body.append(title);
    const text = el('div', { class: 'card-text content mt-0 mb-3' });
    const p = el('p');
    p.append(marked(h.snippet_html));
    text.append(p);
    const excerpt = h.code_html ? [L.code, h.code_html, 'code'] : h.terminal_html ? [L.terminal, h.terminal_html, 'terminal'] : null;
    if (excerpt) {
      const fig = el('figure', { class: `search-excerpt ${excerpt[2]}` });
      fig.append(el('figcaption', {}, excerpt[0]));
      const pre = el('pre');
      pre.append(marked(excerpt[1]));
      fig.append(pre);
      text.append(fig);
    } else if (h.image_html) {
      const pi = el('p', { class: 'search-excerpt-image' });
      pi.append(el('span', {}, L.image), marked(h.image_html));
      text.append(pi);
    }
    const badges = [];
    if (h.kind === 'newsletter') badges.push(L.newsletter);
    if (h.where && h.where.length) badges.push(`${L.alsoin} ${h.where.map((w) => L[`where_${w}`] || w).join(' · ')}`);
    if (badges.length) {
      const row = el('p', { class: 'search-where' });
      for (const b of badges) row.append(el('span', { class: 'search-badge' }, b));
      text.append(row);
    }
    body.append(text);
    const meta = el('div', { class: 'post-meta flex-grow-1 d-flex align-items-end' });
    const left = el('div', { class: 'me-auto' });
    left.append(el('i', { class: 'far fa-calendar fa-fw me-1' }), el('time', { datetime: h.date }, fmtDate(h.date)));
    if (h.category) left.append(' ', el('i', { class: 'far fa-folder-open fa-fw me-1' }), el('span', { class: 'categories' }, h.category));
    meta.append(left, el('span', { class: 'search-minutes' }, `${h.minutes} ${L.minutes}`));
    body.append(meta);
    c.append(body);
    a.append(c);
    art.append(a);
    return art;
  }

  function renderPager(data) {
    pager.textContent = '';
    if (data.pages < 2) return;
    const nav = el('nav', { 'aria-label': 'Page Navigation' });
    const ul = el('ul', { class: 'pagination align-items-center mt-4 mb-0' });
    const item = (label, n, { disabled = false, active = false, aria } = {}) => {
      const li = el('li', { class: `page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}` });
      const a = el('a', { class: 'page-link', href: disabled ? '#' : link({ page: n > 1 ? String(n) : '' }) });
      if (aria) a.setAttribute('aria-label', aria);
      if (typeof label === 'string') a.textContent = label;
      else a.append(label);
      li.append(a);
      return li;
    };
    ul.append(item(el('i', { class: 'fas fa-angle-left' }), page - 1, { disabled: page <= 1, aria: 'previous-page' }));
    let gap = false;
    for (let i = 1; i <= data.pages; i++) {
      if (i === 1 || i === data.pages || Math.abs(i - page) <= 1) {
        ul.append(item(String(i), i, { active: i === page }));
        gap = false;
      } else if (!gap) {
        const li = el('li', { class: 'page-item disabled' });
        li.append(el('span', { class: 'page-link' }, '...'));
        ul.append(li);
        gap = true;
      }
    }
    ul.append(item(el('i', { class: 'fas fa-angle-right' }), page + 1, { disabled: page >= data.pages, aria: 'next-page' }));
    nav.append(ul);
    pager.append(nav);
  }

  async function home() {
    const ex = examples();
    try {
      const r = await fetch(API.replace(/\/search$/, '/stats'));
      if (r.ok) {
        const s = await r.json();
        status.append(el('p', { class: 'search-page-lead' },
          L.intro.replace('{articles}', fmtN(s.articles + s.newsletters)).replace('{code}', fmtN(s.code_blocks)).replace('{casts}', fmtN(s.terminal_recordings))));
      }
    } catch { /* the form still works */ }
    if (ex) status.append(ex);
  }

  async function run() {
    document.title = `${q} · ${document.title}`;
    intro.hidden = true;
    const api = new URLSearchParams({ q, facets: '1' });
    for (const k of ['page', 'kind', 'cat', 'tag', 'year', 'sort', 'exact']) if (params.get(k)) api.set(k, params.get(k));
    let data;
    try {
      const r = await fetch(`${API}?${api}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      data = await r.json();
    } catch {
      status.append(el('p', { class: 'search-page-notice' }, L.error));
      return;
    }
    plausible('Search', { props: { query: q.toLowerCase().slice(0, 100), results: String(data.total), page: String(page), source: params.get('from') === 'blog' ? 'blog' : 'buscador' } });

    if (data.corrected) {
      const fix = el('a', { href: `${location.pathname}?q=${encodeURIComponent(data.corrected)}` });
      fix.append(el('em', {}, data.corrected));
      notice(L.showing, fix, el('a', { href: link({ exact: '1' }) }, `${L.only} «${q}»`));
    }
    if (data.suggestion) {
      const fix = el('a', { href: `${location.pathname}?q=${encodeURIComponent(data.suggestion)}` });
      fix.append(el('em', {}, data.suggestion));
      notice(`${L.didyoumean}:`, fix);
    }
    if (data.relaxed) notice(L.relaxed);

    if (!data.total) {
      const empty = el('div', { class: 'search-page-empty' });
      empty.append(el('h2', {}, `${L.nothing} «${q}»`), el('p', {}, L.nothinghint));
      const ex = examples();
      if (ex) empty.append(ex);
      status.append(empty);
      if (params.get('kind') || params.get('cat') || params.get('tag') || params.get('year')) renderFilters(data);
      return;
    }
    status.append(el('p', { class: 'search-page-count' },
      `${fmtN(data.total)} ${data.total === 1 ? L.result : L.results} · ${(data.took_ms / 1000).toLocaleString(document.documentElement.lang || undefined, { maximumFractionDigits: 2 })} s`));
    renderFilters(data);
    data.results.forEach((h, i) => list.append(card(h, i + 1)));
    renderPager(data);
  }

  if (q) run();
  else home();
}
