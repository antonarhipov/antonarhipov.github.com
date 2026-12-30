/**
 * Presentation-mode debugger. The server renders the finished program (all values shown,
 * every link live). This script pauses it and lets the reader step: Step over reveals the
 * next line's value, Step Into opens the file or document a line refers to, Step Out returns.
 * Position and breakpoints are kept per file for the browser session.
 */

type Frame = { caller: string; callerFile: string; callerLine: number; callee: string; at?: string; fresh?: boolean };
type State = { step: number; stopped: boolean; bps: number[]; focus: string; filter: string };
type Return = { key: string; action: 'over' | 'resume' };

const NS = 'b4:';
const store = {
  get<T>(k: string): T | null {
    try {
      const raw = sessionStorage.getItem(NS + k);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set(k: string, v: unknown) {
    try {
      sessionStorage.setItem(NS + k, JSON.stringify(v));
    } catch {
      /* private mode: stepping still works, it just is not remembered */
    }
  },
  del(k: string) {
    try {
      sessionStorage.removeItem(NS + k);
    } catch {
      /* ignore */
    }
  },
};

const norm = (href: string) => new URL(href, location.href).pathname.replace(/\/?$/, '/');
const here = norm(location.pathname);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => matchMedia('(max-width: 899px)').matches;
const ready = () => document.documentElement.setAttribute('data-b4-ready', '');

let stack: Frame[] = store.get<Frame[]>('stack') ?? [];
const saveStack = () => store.set('stack', stack);
const topFrame = () => stack[stack.length - 1] as Frame | undefined;
const framed = () => topFrame()?.callee === here;

function returnToCaller(action: Return['action']) {
  const f = stack.pop();
  if (!f) return;
  saveStack();
  store.set('return', { key: f.caller, action } satisfies Return);
  location.href = f.caller;
}

/* ---------- variables sheet (phone) ---------- */

const aside = document.querySelector<HTMLElement>('[data-b4-vars]');
const sheetBtn = document.querySelector<HTMLButtonElement>('[data-b4-sheet]');
function setSheet(open: boolean) {
  if (!aside || !sheetBtn) return;
  aside.classList.toggle('is-open', open);
  sheetBtn.setAttribute('aria-expanded', String(open));
  sheetBtn.setAttribute('aria-label', open ? 'Hide variables' : 'Show variables');
}
sheetBtn?.addEventListener('click', () => setSheet(!aside!.classList.contains('is-open')));

/* ---------- file pages ---------- */

function initProgram(program: HTMLElement) {
  const file = program.dataset.file ?? '';
  const lines = [...program.querySelectorAll<HTMLElement>('.b4-line')];
  const exec = lines.filter((l) => l.dataset.x !== undefined).sort((a, b) => Number(a.dataset.x) - Number(b.dataset.x));
  const len = exec.length;
  const defaultBps = exec.filter((l) => l.dataset.bp === '1').map((l) => Number(l.dataset.x));

  const toolbar = document.querySelector<HTMLElement>('[data-b4-toolbar]');
  const runBox = toolbar?.querySelector<HTMLElement>('[data-run]');
  const doneBox = toolbar?.querySelector<HTMLElement>('[data-done]');
  const statusEl = toolbar?.querySelector<HTMLElement>('[data-status]');
  const exitEl = toolbar?.querySelector<HTMLElement>('[data-exit]');
  const intoBtn = toolbar?.querySelector<HTMLElement>('[data-act="into"]');
  const frameEl = aside?.querySelector<HTMLElement>('[data-frame]');
  const novars = aside?.querySelector<HTMLElement>('[data-novars]');
  const peek = aside?.querySelector<HTMLElement>('[data-peek]');
  const varsBody = aside?.querySelector<HTMLElement>('[data-vars-body]');
  const vars = aside ? [...aside.querySelectorAll<HTMLDetailsElement>('.b4-var[data-after]')] : [];
  const chips = [...program.querySelectorAll<HTMLElement>('.b4-inl')];
  const filterBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-b4-filter]')];
  const countEl = document.querySelector<HTMLElement>('[data-b4-count]');

  const visible = (i: number) => !exec[i].hidden;
  const nextVisible = (from: number) => {
    for (let i = Math.max(from, 0); i < len; i++) if (visible(i)) return i;
    return len;
  };
  const fresh = (): State => ({ step: -1, stopped: false, bps: [...defaultBps], focus: '', filter: '' });
  let st: State = store.get<State>('state:' + here) ?? fresh();
  const nextBp = (from: number) => {
    for (let i = Math.max(from, 0); i < len; i++) if (visible(i) && st.bps.includes(i)) return i;
    return len;
  };
  const isDone = () => st.step >= len;
  /** The last line of a file that was stepped into has run: paused on the closing brace, about to return. */
  const returning = () => isDone() && !st.stopped && framed();
  const lastLine = lines[lines.length - 1] as HTMLElement | undefined;
  let shownFocus = '';
  const save = () => store.set('state:' + here, st);

  /** Fold the categories that are filtered out, the way an editor folds a block. */
  function setFilter(cat: string) {
    st.filter = cat;
    let shown = 0;
    for (const line of lines) {
      const c = line.dataset.cat;
      if (c === undefined) continue;
      const off = !!cat && c !== cat;
      if (line.dataset.foldHead !== undefined) line.classList.toggle('is-folded', off);
      else line.hidden = off;
      if (!off && line.dataset.x !== undefined) shown += 1;
    }
    for (const b of filterBtns) b.setAttribute('aria-pressed', String((b.dataset.b4Filter ?? '') === cat));
    if (countEl) countEl.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}${cat ? ` in ${cat}` : ''}`;
  }

  function render(opts: { scroll?: boolean } = {}) {
    const done = isDone();
    const assigned = done ? (st.stopped ? 0 : len) : st.step;
    const ran = (i: number) => i < assigned && visible(i);
    const back = returning();
    const cur = done ? (back ? lastLine ?? null : null) : exec[st.step];

    for (const line of lines) {
      line.classList.toggle('is-exec', line === cur);
      if (line.dataset.x === undefined) continue;
      const x = Number(line.dataset.x);
      const bp = st.bps.includes(x);
      line.classList.toggle('is-bp', bp);
      line.classList.toggle('is-ran', ran(x));
      const gutter = line.querySelector<HTMLElement>('.b4-gutter');
      gutter?.setAttribute('aria-label', `${bp ? 'Remove' : 'Add'} breakpoint at line ${line.dataset.n}`);
      gutter?.setAttribute('aria-pressed', String(bp));
    }

    let latest = '';
    for (let i = 0; i < len; i++) if (ran(i) && exec[i].dataset.var) latest = exec[i].dataset.var!;
    const focus = st.focus || latest;
    shownFocus = focus;

    let shown = 0;
    let focused: HTMLDetailsElement | null = null;
    for (const v of vars) {
      const vis = ran(Number(v.dataset.after));
      v.hidden = !vis;
      if (vis) shown += 1;
      const open = vis && v.dataset.var === focus;
      if (v.open !== open) v.open = open;
      if (open) focused = v;
      let last: HTMLElement | null = null;
      for (const s of v.querySelectorAll<HTMLElement>('.b4-var-sum')) {
        s.hidden = true;
        if (ran(Number(s.dataset.after))) last = s;
      }
      if (last) last.hidden = false;
      for (const k of v.querySelectorAll<HTMLElement>('.b4-kid[data-after]')) k.hidden = !ran(Number(k.dataset.after));
    }
    for (const c of chips) c.classList.toggle('is-focus', !!focus && c.dataset.focus === focus);

    if (novars) {
      novars.hidden = shown > 0;
      novars.textContent = done
        ? st.stopped
          ? 'Stopped. Rerun to start again.'
          : ''
        : `Nothing assigned yet. Step over line ${cur?.dataset.n} and watch this panel.`;
      if (!novars.textContent) novars.hidden = true;
    }

    if (runBox) runBox.hidden = done && !back;
    if (doneBox) doneBox.hidden = !done || back;
    if (statusEl && cur)
      statusEl.textContent = back ? `Line ${cur.dataset.n}, returns to ${topFrame()?.callerFile}` : `Paused at line ${cur.dataset.n}`;
    if (exitEl) exitEl.textContent = st.stopped ? 'Stopped.' : 'Process finished with exit code 0';
    if (intoBtn) {
      const target = cur?.dataset.into ? ' the line under the arrow' : '';
      intoBtn.title = `Step Into${target} (F7)`;
    }

    const f = topFrame();
    const frameNote = done && !back
      ? st.stopped
        ? 'stopped'
        : 'finished'
      : framed() && f
        ? `main:${f.callerLine} / ${file}:${cur?.dataset.n}`
        : `main:${cur?.dataset.n}`;
    if (frameEl) frameEl.textContent = frameNote;

    if (peek) {
      const v = focused ?? vars.filter((it) => !it.hidden).pop() ?? null;
      const sum = v ? [...v.querySelectorAll<HTMLElement>('.b4-var-sum')].find((s) => !s.hidden)?.textContent ?? '' : '';
      peek.textContent = v ? `${v.querySelector('.b4-var-name')?.textContent} ${sum}` : frameNote;
    }

    save();

    if (opts.scroll && cur) {
      cur.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
      if (focused && varsBody && !phone()) {
        const top = focused.offsetTop - varsBody.offsetTop;
        if (top < varsBody.scrollTop || top + 44 > varsBody.scrollTop + varsBody.clientHeight) varsBody.scrollTop = Math.max(top - 8, 0);
      }
    }
    ready();
  }

  /** A step taken here makes any frame that was opened from this file stale. */
  function dropFramesFromHere() {
    const i = stack.findIndex((f) => f.caller === here);
    if (i > -1) {
      stack = stack.slice(0, i);
      saveStack();
    }
  }

  function go(step: number) {
    dropFramesFromHere();
    st = { ...st, step: Math.min(step, len), stopped: false, focus: '' };
    render({ scroll: true });
  }

  const stepOver = () => {
    if (returning()) returnToCaller('over');
    else if (!isDone()) go(nextVisible(st.step + 1));
  };
  const stepInto = () => {
    if (returning()) return returnToCaller('over');
    if (isDone()) return;
    const cur = exec[st.step];
    const href = cur.dataset.into;
    if (!href) return stepOver();
    dropFramesFromHere();
    stack.push({ caller: here, callerFile: file, callerLine: Number(cur.dataset.n), callee: norm(href), at: cur.dataset.intoAt, fresh: true });
    saveStack();
    save();
    location.href = href;
  };
  const stepOut = () => {
    if (isDone() && !returning()) return;
    if (framed()) returnToCaller('over');
    else go(nextBp(st.step + 1));
  };
  const resume = () => {
    if (returning()) return returnToCaller('resume');
    if (isDone()) return;
    const nb = nextBp(st.step + 1);
    if (nb >= len && framed()) returnToCaller('resume');
    else go(nb);
  };
  const stop = () => {
    if (isDone() && !returning()) return;
    stack = [];
    saveStack();
    st = { ...st, step: len, stopped: true, focus: '' };
    render();
  };
  const rerun = () => {
    stack = [];
    saveStack();
    st = { ...st, stopped: false, focus: '' };
    const b = nextBp(0);
    st.step = b < len ? b : nextVisible(0);
    render({ scroll: true });
  };

  /* starting position */
  setFilter(st.filter);
  let scrollFirst = false;
  const f = topFrame();
  const ret = store.get<Return>('return');
  if (ret && ret.key === here) {
    store.del('return');
    if (st.step < 0) st.step = nextVisible(0);
    else if (st.step < len) st.step = ret.action === 'resume' ? nextBp(st.step + 1) : nextVisible(st.step + 1);
    st.focus = '';
    scrollFirst = true;
  } else if (f && f.callee === here && f.fresh) {
    // just stepped into this file: a new call starts at its first line
    f.fresh = false;
    saveStack();
    st = fresh();
    setFilter('');
    const at = f.at ? exec.findIndex((l) => l.dataset.label === f.at) : -1;
    st.step = at > -1 ? at : nextVisible(0);
    scrollFirst = true;
  }
  if (st.step < 0) {
    const b = nextBp(0);
    st.step = b < len ? b : nextVisible(0);
  }
  if (st.step < len && !visible(st.step)) st.step = nextVisible(st.step);
  render({ scroll: scrollFirst });

  /* wiring */
  toolbar?.addEventListener('click', (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
    if (act === 'over') stepOver();
    else if (act === 'into') stepInto();
    else if (act === 'out') stepOut();
    else if (act === 'resume') resume();
    else if (act === 'stop') stop();
    else if (act === 'rerun') rerun();
  });

  program.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const gutter = target.closest<HTMLElement>('button.b4-gutter');
    if (gutter) {
      const x = Number(gutter.closest<HTMLElement>('.b4-line')!.dataset.x);
      st.bps = st.bps.includes(x) ? st.bps.filter((b) => b !== x) : [...st.bps, x];
      render();
      return;
    }
    const chip = target.closest<HTMLElement>('.b4-inl');
    if (chip?.dataset.focus) {
      st.focus = chip.dataset.focus;
      render();
      if (phone()) setSheet(true);
    }
  });

  for (const v of vars) {
    // native <details>: follow the reader when they open or close a row themselves
    v.addEventListener('toggle', () => {
      const id = v.dataset.var!;
      const should = !v.hidden && id === shownFocus;
      if (v.open === should) return;
      st.focus = v.open ? id : 'none';
      render();
    });
  }

  for (const b of filterBtns) {
    b.addEventListener('click', () => {
      setFilter(b.dataset.b4Filter ?? '');
      if (!isDone() && !visible(st.step)) st.step = nextVisible(st.step);
      st.focus = '';
      render();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement;
    if (e.key === 'F8') {
      e.preventDefault();
      if (e.shiftKey) stepOut();
      else stepOver();
    } else if (e.key === 'F7') {
      e.preventDefault();
      stepInto();
    } else if (e.key === 'F9') {
      e.preventDefault();
      resume();
    } else if ((e.key === ' ' || e.key === 'ArrowRight') && !e.shiftKey && (!isDone() || returning())) {
      if (t.closest?.('input, textarea, select, button, a, summary, iframe, [contenteditable]')) return;
      e.preventDefault();
      stepOver();
    }
  });
}

/* ---------- document pages ---------- */

function initDoc() {
  const out = document.querySelector<HTMLAnchorElement>('[data-act="out"]');
  const frameEl = aside?.querySelector<HTMLElement>('[data-frame]');
  const peek = aside?.querySelector<HTMLElement>('[data-peek]');
  const f = topFrame();
  const inFrame = !!f && f.callee === here;
  if (inFrame && f.fresh) {
    f.fresh = false;
    saveStack();
  }
  if (inFrame && f) {
    const label = out?.querySelector<HTMLElement>('[data-out-label]');
    if (label) label.textContent = `to ${f.callerFile}`;
    if (frameEl) frameEl.textContent = `${f.callerFile}:${f.callerLine}`;
  }
  if (peek) peek.textContent = frameEl?.textContent ?? '';

  out?.addEventListener('click', (e) => {
    if (!framed()) return; // plain link back to the file
    e.preventDefault();
    returnToCaller('over');
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'F8' || e.key === 'F9') {
      e.preventDefault();
      out?.click();
    }
  });

  // figures: the image's alt text is its caption (the post is plain markdown)
  let n = 0;
  for (const img of document.querySelectorAll<HTMLImageElement>('.b4-prose > p > img:only-child')) {
    const p = img.parentElement!;
    if (p.textContent?.trim()) continue;
    n += 1;
    const figure = document.createElement('figure');
    const cap = document.createElement('figcaption');
    const b = document.createElement('b');
    b.textContent = `Fig. ${n}`;
    cap.append(b, document.createTextNode(img.alt));
    figure.append(img, cap);
    p.replaceWith(figure);
  }
  ready();
}

// on a phone the tab strip scrolls: keep the open file's tab in view
const tabs = document.querySelector<HTMLElement>('.b4-tabs');
const openTab = tabs?.querySelector<HTMLElement>('[aria-current="page"]');
if (tabs && openTab) {
  const over = openTab.offsetLeft + openTab.offsetWidth - tabs.clientWidth;
  if (over > 0) tabs.scrollLeft = over + 16;
}

const program = document.querySelector<HTMLElement>('[data-b4-program]');
if (program) initProgram(program);
else initDoc();
