/**
 * Browser behaviour for the IDE window: the debug session, tool-window toggles, theme,
 * tree folds, Search Everywhere and the project filter. One module, loaded once; it
 * re-applies its state to the new DOM after every client-side navigation.
 */
import { navigate } from 'astro:transitions/client';
import {
  consoleHtml,
  framesHtml,
  initialState,
  lineDecor,
  reduce,
  rowsHtml,
  view,
  type Action,
  type DebugData,
  type DebugState,
} from './debugger';

type Panel = 'project' | 'editor' | 'debug' | 'docs';
type Ui = {
  project: boolean;
  /** null = automatic: open while the editor shows the execution point. */
  debug: boolean | null;
  /** null = automatic: open on wide screens. */
  docs: boolean | null;
  quick: boolean;
  folds: Record<string, boolean>;
  treeScroll: number;
};

const DEBUG_KEY = 'ide.debug';
const UI_KEY = 'ide.ui';
const THEME_KEY = 'ide.theme';
const ALT_HASH = '#stage';
const WIDE = '(min-width: 1280px)';

const read = <T>(store: Storage, key: string): T | null => {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const write = (store: Storage, key: string, value: unknown) => {
  try {
    store.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    /* storage unavailable: state simply lasts for this page */
  }
};

let data: DebugData | null = null;
let state: DebugState | null = null;
let ui: Ui = { project: true, debug: null, docs: null, quick: true, folds: {}, treeScroll: 0, ...(read<Partial<Ui>>(sessionStorage, UI_KEY) ?? {}) };
let panel: Panel = 'editor';
let keepPanel = false;
let applying = false;

const $ = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode = document) => from.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode = document) => Array.from(from.querySelectorAll<T>(sel));
const root = () => $('[data-ide]');

function currentFile(el: HTMLElement): string {
  const alt = el.dataset.altFile;
  return alt && location.hash === ALT_HASH ? alt : el.dataset.file ?? '';
}

function loadData(): DebugData | null {
  if (data) return data;
  const node = document.getElementById('ide-data');
  if (!node?.textContent) return null;
  try {
    data = JSON.parse(node.textContent) as DebugData;
  } catch {
    data = null;
  }
  return data;
}

function loadState(d: DebugData): DebugState {
  const saved = read<DebugState>(sessionStorage, DEBUG_KEY);
  const fresh = initialState(d);
  if (!saved || typeof saved.step !== 'number' || saved.step < 0 || saved.step > d.exec.length) return fresh;
  return { ...fresh, ...saved, bps: saved.bps ?? fresh.bps, open: saved.open ?? fresh.open };
}

const saveUi = () => write(sessionStorage, UI_KEY, ui);

/** Bring the DOM in line with the session and UI state. Safe to call at any time. */
function apply() {
  const el = root();
  const d = loadData();
  if (!el || !d) return;
  state ??= loadState(d);
  applying = true;
  const html = document.documentElement;
  html.dataset.hash = location.hash;

  const file = currentFile(el);
  const v = view(state, d, file);
  const isHome = el.dataset.file === d.homeFile;
  const debugOpen = ui.debug ?? (isHome || (!!state.into && file === state.into));
  const docsOpen = ui.docs ?? window.matchMedia(WIDE).matches;

  el.dataset.run = v.done ? 'done' : 'live';
  el.dataset.project = ui.project ? 'open' : 'closed';
  el.dataset.debug = debugOpen ? 'open' : 'closed';
  el.dataset.docs = ui.docs === null ? 'auto' : ui.docs ? 'open' : 'closed';
  el.dataset.quick = ui.quick ? 'open' : 'closed';
  el.dataset.panel = panel;
  const pressed = { project: ui.project, debug: debugOpen, docs: docsOpen };
  $$('.ide-stripe [data-toggle]', el).forEach((b) => b.setAttribute('aria-pressed', String(pressed[b.dataset.toggle as keyof typeof pressed])));
  $$('[data-panel-btn]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.panelBtn === panel)));

  // Debug tool window
  const set = (sel: string, markup: string) => {
    const node = $(sel, el);
    if (node && node.innerHTML !== markup) node.innerHTML = markup;
  };
  const text = (sel: string, value: string) => {
    const node = $(sel, el);
    if (node && node.textContent !== value) node.textContent = value;
  };
  set('[data-ide-vars]', rowsHtml(v, d.run));
  set('[data-ide-frames]', framesHtml(v));
  set('[data-ide-console]', consoleHtml(v));
  text('[data-ide-session]', v.sessionNote);
  text('[data-ide-hint]', v.hint);
  text('[data-ide-thread]', v.thread);
  text('[data-ide-at]', v.done ? v.sessionNote : v.at);
  text('[data-ide-at-source]', v.atSource);
  text('[data-ide-caret]', v.caret);
  $$('[data-ide-panel]', el).forEach((p) => (p.hidden = p.dataset.idePanel !== state!.panel));
  $$('[data-act="panel"]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.panelName === state!.panel)));
  $$('[data-act="mute"]', el).forEach((b) => b.setAttribute('aria-pressed', String(state!.muted)));
  $$<HTMLButtonElement>('button[data-run-only]', el).forEach((b) => (b.disabled = v.done));
  const input = $<HTMLInputElement>('[data-ide-eval]', el);
  if (input && document.activeElement !== input) input.value = state.expr;

  // Editor gutters and inline values
  $$('[data-ide-code]', el).forEach((code) => {
    const decor = lineDecor(state!, d, code.dataset.file ?? '');
    $$('.ide-ln', code).forEach((ln) => {
      const dec = decor[Number(ln.dataset.line)] ?? {};
      ln.classList.toggle('is-exec', !!dec.exec);
      ln.classList.toggle('is-caller', !!dec.caller);
      ln.classList.toggle('is-bp', !!dec.bp);
      ln.classList.toggle('is-live', !!dec.bp && !!dec.live);
      const inl = ln.querySelector('[data-inl]');
      if (inl && inl.textContent !== (dec.inline ?? '')) inl.textContent = dec.inline ?? '';
      const gut = ln.querySelector('button[data-act="bp"]');
      if (gut) gut.setAttribute('aria-pressed', String(!!dec.bp));
    });
  });

  // Documentation: the row that the current line of main() talks about
  $$('[data-doc-row]', el).forEach((row) => row.classList.toggle('is-hl', isHome && row.dataset.docRow === v.docRow));

  // Two files on one page (Talks.kt and Stage.kt): mark the visible one
  if (el.dataset.altFile) {
    $$('[data-file-link]', el).forEach((a) => {
      const name = a.dataset.fileLink;
      if (name !== el.dataset.file && name !== el.dataset.altFile) return;
      if (name === file) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $$('.ide-crumbs a[aria-current]', el).forEach((a) => (a.textContent = file));
  }

  // Project tree: folds and scroll position survive navigation
  $$<HTMLDetailsElement>('details[data-fold]', el).forEach((det) => {
    const want = ui.folds[det.dataset.fold ?? ''];
    if (want === undefined) return;
    if (!want && det.querySelector('[aria-current="page"]')) return;
    if (det.open !== want) det.open = want;
  });
  const tree = $('[data-ide-tree]', el);
  if (tree && Math.abs(tree.scrollTop - ui.treeScroll) > 1) tree.scrollTop = ui.treeScroll;

  // Keep the open file's tab in view when the strip scrolls
  const tabs = $('.ide-tabs', el);
  const tab = tabs && $('[aria-current="page"]', tabs);
  if (tabs && tab && tabs.clientWidth) {
    if (tab.offsetLeft < tabs.scrollLeft || tab.offsetLeft + tab.offsetWidth > tabs.scrollLeft + tabs.clientWidth)
      tabs.scrollLeft = Math.max(0, tab.offsetLeft - 8);
  }

  const theme = html.dataset.theme === 'light' ? 'light' : 'dark';
  $$('[data-ide-theme]', el).forEach((b) => {
    const label = `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`;
    b.setAttribute('aria-label', label);
    b.title = label;
  });

  html.classList.remove('ide-restoring');
  queueMicrotask(() => (applying = false));
}

/** Scroll `el` into view inside `box` only, never the page. */
function reveal(el: HTMLElement | null | undefined, box: HTMLElement | null | undefined, margin = 44) {
  if (!el || !box || !el.offsetParent) return;
  const a = el.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  if (a.top < b.top) box.scrollTop -= b.top - a.top + margin;
  else if (a.bottom > b.bottom) box.scrollTop += Math.min(a.bottom - b.bottom + margin, a.top - b.top);
}

/** `docs`: also bring the matching Documentation row into view (only after a debugger action). */
function revealExecutionPoint(margin = 44, docs = true) {
  const line = $('.ide-ln.is-exec, .ide-ln.is-caller');
  reveal(line, line?.closest<HTMLElement>('[data-ide-editor]'), margin);
  if (!docs) return;
  const row = $('.ide-docs [data-doc-row].is-hl');
  reveal(row, row?.closest<HTMLElement>('.ide-docs-body'), 12);
}

/** On a page with two files, bring the part of the documentation about the visible one to the top. */
function revealAltDocs() {
  const el = root();
  const body = $('.ide-docs-body');
  if (!el?.dataset.altFile || !body) return;
  const anchor = $('[data-doc-alt]', body);
  body.scrollTop = location.hash === ALT_HASH && anchor ? anchor.offsetTop - body.offsetTop - 8 : 0;
}

/** Show a page of this site: swap documents, or only switch file when it lives on this page. */
function go(href: string) {
  const to = new URL(href, location.href);
  if (to.pathname === location.pathname) {
    if (to.hash !== location.hash) history.pushState(history.state, '', to.pathname + to.search + to.hash);
    keepPanel = false;
    apply();
    revealAltDocs();
    revealExecutionPoint();
  } else {
    navigate(to.pathname + to.search + to.hash);
  }
}

function dispatch(action: Action) {
  const d = loadData();
  if (!d) return;
  state ??= loadState(d);
  const result = reduce(state, action, d);
  state = result.state;
  write(sessionStorage, DEBUG_KEY, state);
  if (result.goto) {
    keepPanel = true;
    go(result.goto);
  } else {
    apply();
    if (action.type === 'stop') revealExecutionPoint();
  }
}

function setTheme(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme;
  write(localStorage, THEME_KEY, theme);
  apply();
}

// ---- Search Everywhere ---------------------------------------------------------------------
function filterSearch(query: string) {
  const q = query.trim().toLowerCase();
  let first: HTMLElement | null = null;
  $$('[data-ide-search-list] li').forEach((li) => {
    li.hidden = !!q && !(li.dataset.search ?? '').includes(q);
    li.classList.remove('is-active');
    if (!li.hidden && !first) first = li;
  });
  (first as HTMLElement | null)?.classList.add('is-active');
  const empty = $('[data-ide-search-empty]');
  if (empty) empty.hidden = !!first;
}
function openSearch() {
  const dialog = $<HTMLDialogElement>('[data-ide-search-dialog]');
  const input = $<HTMLInputElement>('[data-ide-search-input]');
  if (!dialog || !input) return;
  if (!dialog.open) dialog.showModal();
  input.value = '';
  filterSearch('');
  input.focus();
}
function moveSearch(delta: number) {
  const items = $$('[data-ide-search-list] li').filter((li) => !li.hidden);
  if (!items.length) return;
  const at = items.findIndex((li) => li.classList.contains('is-active'));
  const next = items[(at + delta + items.length) % items.length];
  items.forEach((li) => li.classList.toggle('is-active', li === next));
  next.scrollIntoView({ block: 'nearest' });
}

// ---- Project filter (Projects.kt) -----------------------------------------------------------
function filterProjects(category: string) {
  $$('[data-ide-filter]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.ideFilter ?? '') === category)));
  $$('[data-doc-cat]').forEach((group) => (group.hidden = !!category && group.dataset.docCat !== category));
  $$('.ide-ln[data-cat]').forEach((ln) => ln.classList.toggle('is-dim', !!category && ln.dataset.cat !== category));
  const shown = $$('[data-doc-project]').filter((p) => !p.closest('[hidden]')).length;
  const count = $('[data-ide-filter-count]');
  if (count) count.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}${category ? ` in ${category}` : ''}`;
}

// ---- Events -------------------------------------------------------------------------------
const STEP_ACTIONS = new Set(['stepOver', 'stepInto', 'stepOut', 'resume', 'rerun', 'stop', 'mute']);

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target?.closest) return;

  const act = target.closest<HTMLElement>('[data-act]');
  if (act) {
    const name = act.dataset.act ?? '';
    if (name === 'bp') dispatch({ type: 'bp', line: Number(act.dataset.line) });
    else if (name === 'panel') dispatch({ type: 'panel', panel: act.dataset.panelName === 'console' ? 'console' : 'vars' });
    else if (name === 'open') dispatch({ type: 'open', key: act.dataset.key ?? '' });
    else if (name === 'quick-close') {
      ui.quick = false;
      saveUi();
      apply();
    } else if (STEP_ACTIONS.has(name)) dispatch({ type: name } as Action);
    return;
  }

  const toggle = target.closest<HTMLElement>('[data-toggle]');
  const el = root();
  if (toggle && el) {
    const which = toggle.dataset.toggle;
    if (which === 'project') ui.project = el.dataset.project !== 'open';
    if (which === 'debug') ui.debug = el.dataset.debug !== 'open';
    if (which === 'docs') ui.docs = !(ui.docs ?? window.matchMedia(WIDE).matches);
    saveUi();
    apply();
    return;
  }

  const tab = target.closest<HTMLElement>('[data-panel-btn]');
  if (tab) {
    panel = (tab.dataset.panelBtn as Panel) ?? 'editor';
    apply();
    return;
  }

  if (target.closest('[data-open-docs]')) {
    event.preventDefault();
    ui.docs = true;
    panel = 'docs';
    saveUi();
    apply();
    $('.ide-docs-body')?.focus({ preventScroll: true });
    return;
  }

  if (target.closest('[data-ide-theme]')) return setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  if (target.closest('[data-ide-search]')) return openSearch();
  const dialog = $<HTMLDialogElement>('[data-ide-search-dialog]');
  if (dialog && (target === dialog || target.closest('[data-ide-search-close]'))) return dialog.close();

  const filter = target.closest<HTMLElement>('[data-ide-filter]');
  if (filter) return filterProjects(filter.dataset.ideFilter ?? '');
});

// Links between two files that share a page are handled here, without a document swap.
document.addEventListener(
  'click',
  (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    const el = root();
    if (!link || !el?.dataset.altFile || link.target === '_blank') return;
    const to = new URL(link.href, location.href);
    if (to.origin !== location.origin || to.pathname !== location.pathname) return;
    if (to.hash !== '' && to.hash !== ALT_HASH) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    panel = 'editor';
    go(link.href);
  },
  true,
);

let lastShift = 0;
document.addEventListener('keydown', (event) => {
  const target = event.target as HTMLElement | null;
  if (target?.matches?.('[data-ide-eval]') && event.key === 'Enter') {
    dispatch({ type: 'expr', expr: (target as HTMLInputElement).value });
    return;
  }
  if (target?.matches?.('[data-ide-search-input]')) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveSearch(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      $<HTMLAnchorElement>('[data-ide-search-list] li.is-active a')?.click();
    }
    return;
  }
  if (!root()) return;
  let action: Action['type'] | null = null;
  if (event.key === 'F8') action = event.shiftKey ? 'stepOut' : 'stepOver';
  else if (event.key === 'F7') action = 'stepInto';
  else if (event.key === 'F9') action = 'resume';
  else if (event.key === 'F2' && (event.ctrlKey || event.metaKey)) action = 'stop';
  if (action) {
    event.preventDefault();
    dispatch({ type: action } as Action);
  }
  if (event.key !== 'Shift') lastShift = 0;
});
document.addEventListener('keyup', (event) => {
  if (event.key !== 'Shift' || !root()) return;
  const now = Date.now();
  if (lastShift && now - lastShift < 350) {
    lastShift = 0;
    openSearch();
  } else lastShift = now;
});
document.addEventListener('input', (event) => {
  const target = event.target as HTMLElement | null;
  if (target?.matches?.('[data-ide-search-input]')) filterSearch((target as HTMLInputElement).value);
});

// <details> folds and the tree's scroll position: remembered for the session.
document.addEventListener(
  'toggle',
  (event) => {
    const det = event.target as HTMLDetailsElement | null;
    const key = det?.dataset?.fold;
    if (!key || applying || ui.folds[key] === det!.open) return;
    ui.folds[key] = det!.open;
    saveUi();
  },
  true,
);
document.addEventListener(
  'scroll',
  (event) => {
    const el = event.target as HTMLElement | null;
    if (!el?.matches?.('[data-ide-tree]') || applying) return;
    ui.treeScroll = el.scrollTop;
    saveUi();
  },
  true,
);

const onHash = () => {
  apply();
  revealAltDocs();
};
window.addEventListener('hashchange', onHash);
window.addEventListener('popstate', () => setTimeout(onHash));
window.matchMedia(WIDE).addEventListener('change', apply);

// Client-side navigation: carry the theme over before the swap, re-apply the session right after it.
document.addEventListener('astro:before-swap', (event) => {
  const next = (event as Event & { newDocument: Document; to?: URL }).newDocument.documentElement;
  const now = document.documentElement;
  next.classList.add('ide-js');
  next.classList.remove('ide-restoring');
  if (now.dataset.theme) next.dataset.theme = now.dataset.theme;
  next.dataset.hash = (event as Event & { to?: URL }).to?.hash ?? '';
});
document.addEventListener('astro:after-swap', () => {
  const byDebugger = keepPanel;
  if (!byDebugger) panel = 'editor';
  keepPanel = false;
  apply();
  revealAltDocs();
  revealExecutionPoint(44, byDebugger);
});

apply();
revealAltDocs();
revealExecutionPoint(4, false);
