/**
 * The debug session of Home.kt as a pure model: state, actions, and the HTML of the
 * Debug tool window. No DOM access here, so Astro renders the first frame at build time
 * with exactly the code the browser uses afterwards.
 */

export type VarLink = { label: string; href: string; ext?: boolean };

export type VarNode = {
  /** Unique key for the expanded/collapsed state. Required when the node has children. */
  key?: string;
  name: string;
  nameKind?: 'name' | 'str' | 'num';
  type?: string;
  val?: string;
  valKind?: 'text' | 'str' | 'num' | 'err';
  /** Trailing grey text. */
  note?: string;
  /** Trailing grey text shown only while the node is collapsed (a preview of its children). */
  closedNote?: string;
  links?: VarLink[];
  children?: VarNode[];
};

/** A local of main(). It exists once the line at exec[after] has run, i.e. when step > after. */
export type TopVar = VarNode & { after: number };

export type IntoTarget = { file: string; href: string; fn: string; line: number; owner: string; text: string };

export type DebugData = {
  homeFile: string;
  homeHref: string;
  pkg: string;
  run: string;
  /** Executable lines of main(), in order (1-based line numbers of Home.kt). */
  exec: number[];
  /** Lines whose call can be stepped into, and where that leads. */
  into: Record<number, IntoTarget>;
  /** Inline value shown after a line once it has run. */
  inline: Record<number, string>;
  /** Documentation row that a line corresponds to. */
  docRow: Record<number, string>;
  /** Source text of each executable line, trimmed. */
  source: Record<number, string>;
  vars: TopVar[];
  /** Plain values behind the variables, for the Evaluate field. */
  scope: Record<string, unknown>;
  invite: { href: string; display: string };
  defaultBps: number[];
};

export type DebugState = {
  step: number;
  /** File name of the callee we stepped into, or ''. */
  into: string;
  bps: Record<number, boolean>;
  open: Record<string, boolean>;
  panel: 'vars' | 'console';
  stopped: boolean;
  muted: boolean;
  expr: string;
};

export type Action =
  | { type: 'stepOver' | 'stepInto' | 'stepOut' | 'resume' | 'rerun' | 'stop' | 'mute' }
  | { type: 'bp'; line: number }
  | { type: 'panel'; panel: 'vars' | 'console' }
  | { type: 'open'; key: string }
  | { type: 'expr'; expr: string };

export type LineDecor = { exec?: boolean; caller?: boolean; bp?: boolean; live?: boolean; inline?: string };

export function initialState(d: DebugData): DebugState {
  const bps: Record<number, boolean> = {};
  d.defaultBps.forEach((n) => (bps[n] = true));
  const first = d.exec.findIndex((n) => bps[n]);
  return { step: first < 0 ? 0 : first, into: '', bps, open: { talks: true }, panel: 'vars', stopped: false, muted: false, expr: '' };
}

const isDone = (st: DebugState, d: DebugData) => st.step >= d.exec.length;

/** Apply an action. `goto` is the page the editor should show afterwards (the execution point). */
export function reduce(st: DebugState, a: Action, d: DebugData): { state: DebugState; goto?: string } {
  const done = isDone(st, d);
  const cur = done ? 0 : d.exec[st.step];
  const nextBp = (from: number) => {
    if (!st.muted) for (let i = from; i < d.exec.length; i++) if (st.bps[d.exec[i]]) return i;
    return d.exec.length;
  };
  const go = (step: number) => ({
    state: { ...st, step, into: '', stopped: false, panel: step >= d.exec.length ? ('console' as const) : st.panel },
    goto: d.homeHref,
  });
  switch (a.type) {
    case 'stepOver':
      return done ? { state: st } : go(st.step + 1);
    case 'stepInto': {
      if (done) return { state: st };
      const target = d.into[cur];
      if (target && !st.into) return { state: { ...st, into: target.file }, goto: target.href };
      return go(st.step + 1);
    }
    case 'stepOut':
      return done ? { state: st } : go(st.into ? st.step + 1 : nextBp(st.step + 1));
    case 'resume':
      return done ? { state: st } : go(nextBp(st.step + 1));
    case 'rerun': {
      const first = d.exec.findIndex((n) => st.bps[n]);
      return { state: { ...st, step: first < 0 ? 0 : first, into: '', stopped: false, muted: false, panel: 'vars' }, goto: d.homeHref };
    }
    case 'stop':
      return done ? { state: st } : { state: { ...st, step: d.exec.length, into: '', stopped: true, panel: 'console' } };
    case 'mute':
      return { state: { ...st, muted: !st.muted } };
    case 'bp':
      return d.exec.includes(a.line) ? { state: { ...st, bps: { ...st.bps, [a.line]: !st.bps[a.line] } } } : { state: st };
    case 'panel':
      return { state: { ...st, panel: a.panel } };
    case 'open':
      return { state: { ...st, open: { ...st.open, [a.key]: !st.open[a.key] } } };
    case 'expr':
      return { state: { ...st, expr: a.expr.trim().slice(0, 80) } };
  }
}

export type Row = {
  depth: number;
  key?: string;
  open?: boolean;
  glyph: 'v' | 'f' | 'w';
  name: string;
  nameKind: 'name' | 'str' | 'num';
  type: string;
  val: string;
  valKind: 'text' | 'str' | 'num' | 'err';
  note: string;
  links: VarLink[];
};

export type Frame = { label: string; pkg: string; href: string; selected: boolean };
export type ConsoleLine = { text: string; dim?: boolean; link?: VarLink };

export type View = {
  done: boolean;
  cur: number;
  /** Execution point as "File.kt:line". */
  at: string;
  /** Source text at the execution point. */
  atSource: string;
  rows: Row[];
  frames: Frame[];
  console: ConsoleLine[];
  sessionNote: string;
  hint: string;
  thread: string;
  docRow: string;
  caret: string;
};

function evaluate(src: string, st: DebugState, d: DebugData, has: (i: number) => boolean): Pick<Row, 'type' | 'val' | 'valKind'> {
  const fail = (msg: string) => ({ type: '', val: msg, valKind: 'err' as const });
  let rest = src.trim();
  const head = /^[A-Za-z_]\w*/.exec(rest);
  if (!head) return fail('Expression expected');
  const root = head[0];
  const at = d.vars.findIndex((v) => v.name === root);
  if (at < 0) return fail(`Unresolved reference: ${root}`);
  if (!has(at)) return fail(`Cannot find local variable '${root}'`);
  let val: unknown = d.scope[root];
  rest = rest.slice(root.length);
  let walked = false;
  while (rest) {
    const m = /^\.([A-Za-z_]\w*)(\(\))?|^\[(\d+)\]|^\["([^"]+)"\]/.exec(rest);
    if (!m) return fail(`Unexpected tokens: ${rest}`);
    rest = rest.slice(m[0].length);
    walked = true;
    const key = m[1] || m[3] || m[4];
    const obj = val !== null && typeof val === 'object';
    if (m[1] === 'size' && obj) val = Array.isArray(val) ? val.length : Object.keys(val as object).length;
    else if (m[1] === 'inviteToSpeak' && root === 'anton' && val === d.scope.anton) val = d.invite.display;
    else if ((m[1] === 'first' || m[1] === 'last') && Array.isArray(val)) val = val[m[1] === 'first' ? 0 : val.length - 1];
    else if (obj && Object.prototype.hasOwnProperty.call(val, key)) val = (val as Record<string, unknown>)[key];
    else return fail(`Unresolved reference: ${key}`);
  }
  if (typeof val === 'number') return { type: '', val: String(val), valKind: 'num' };
  if (typeof val === 'string') return { type: '', val: `"${val}"`, valKind: 'str' };
  if (!walked) {
    const v = d.vars[at];
    return { type: v.type ?? '', val: v.val ?? '', valKind: v.valKind ?? 'text' };
  }
  return Array.isArray(val)
    ? { type: '{List}', val: `size = ${val.length}`, valKind: 'text' }
    : { type: '{Map}', val: `size = ${Object.keys(val as object).length}`, valKind: 'text' };
}

/** Everything the UI shows for a state, given which file the editor has open. */
export function view(st: DebugState, d: DebugData, file: string): View {
  const done = isDone(st, d);
  const cur = done ? 0 : d.exec[st.step];
  const target = !done && st.into ? Object.values(d.into).find((t) => t.file === st.into) : undefined;
  const calleeSelected = !!target && file === target.file;
  const has = (i: number) => !done && !calleeSelected && st.step > d.vars[i].after;

  const rows: Row[] = [];
  const push = (node: VarNode, depth: number, glyph: Row['glyph']) => {
    const open = node.key ? !!st.open[node.key] : false;
    rows.push({
      depth,
      key: node.children?.length ? node.key : undefined,
      open,
      glyph,
      name: node.name,
      nameKind: node.nameKind ?? 'name',
      type: node.type ?? '',
      val: node.val ?? '',
      valKind: node.valKind ?? 'text',
      note: [node.note, !open ? node.closedNote : ''].filter(Boolean).join('  '),
      links: node.links ?? [],
    });
    if (open) node.children?.forEach((c) => push(c, depth + 1, 'f'));
  };

  if (!done) {
    const antonAt = d.vars.findIndex((v) => v.name === 'anton');
    const antonLive = antonAt > -1 && has(antonAt);
    push(
      antonLive
        ? { name: 'anton.inviteToSpeak()', val: `"${d.invite.display}"`, valKind: 'str', links: [{ label: 'Open', href: d.invite.href, ext: true }] }
        : { name: 'anton.inviteToSpeak()', val: "Cannot find local variable 'anton'", valKind: 'err' },
      0,
      'w',
    );
    if (st.expr) push({ name: st.expr, ...evaluate(st.expr, st, d, has) }, 0, 'w');
    if (calleeSelected && target) push({ name: 'this', type: `{${target.owner}}`, note: 'Step Out returns to main()' }, 0, 'v');
    d.vars.forEach((v, i) => has(i) && push(v, 0, 'v'));
  }

  const frames: Frame[] = [];
  if (!done) {
    if (target) frames.push({ label: `${target.fn}:${target.line}, ${target.owner}`, pkg: `(${d.pkg})`, href: target.href, selected: calleeSelected });
    frames.push({ label: `main:${cur}, ${d.run}`, pkg: `(${d.pkg})`, href: d.homeHref, selected: !calleeSelected });
  }

  const con: ConsoleLine[] = [{ text: 'Connected to the target VM', dim: true }];
  if (done && !st.stopped) con.push({ text: 'Invite me to speak:', link: { label: d.invite.display, href: d.invite.href, ext: true } });
  if (done) {
    con.push({ text: 'Disconnected from the target VM', dim: true });
    con.push({ text: '' });
    con.push({ text: `Process finished with exit code ${st.stopped ? '130 (interrupted by signal 2:SIGINT)' : '0'}` });
  }

  const at = done ? '' : target ? `${target.file}:${target.line}` : `${d.homeFile}:${cur}`;
  const step = d.into[cur];
  return {
    done,
    cur,
    at,
    atSource: done ? '' : target ? target.text : d.source[cur] ?? '',
    rows,
    frames,
    console: con,
    sessionNote: done ? `${st.stopped ? 'Stopped.' : 'Finished.'} Rerun to debug again.` : `Paused at ${at}`,
    hint: done ? 'Session finished' : target ? 'Step Out returns to main()' : step ? `Step Into opens ${step.file}` : `Step Over runs line ${cur}`,
    thread: done ? 'FINISHED' : 'RUNNING',
    docRow: done || target ? '' : d.docRow[cur] ?? '',
    caret: `${calleeSelected && target ? target.line : file === d.homeFile && !done ? cur : 1}:5`,
  };
}

/** Gutter and line decorations for the file the editor shows. */
export function lineDecor(st: DebugState, d: DebugData, file: string): Record<number, LineDecor> {
  const done = isDone(st, d);
  const cur = done ? 0 : d.exec[st.step];
  const out: Record<number, LineDecor> = {};
  if (file === d.homeFile) {
    d.exec.forEach((n, idx) => {
      const bp = !!st.bps[n];
      const ran = done ? !st.stopped : idx < st.step;
      out[n] = {
        bp,
        live: bp && !st.muted,
        exec: !done && !st.into && n === cur,
        caller: !done && !!st.into && n === cur,
        inline: ran ? d.inline[n] ?? '' : '',
      };
    });
  } else if (!done && st.into === file) {
    const target = Object.values(d.into).find((t) => t.file === file);
    if (target) out[target.line] = { exec: true };
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CHEVRON = '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 5 7 7-7 7"/></svg>';
const FRAME = '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m8 3-6 6 6 6M2 9h12a6 6 0 0 1 0 12H8"/></svg>';

const linkHtml = (l: VarLink) =>
  l.ext
    ? `<a class="ide-link" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`
    : `<a class="ide-link" href="${esc(l.href)}">${esc(l.label)}</a>`;

export function rowsHtml(v: View, run: string): string {
  if (v.done)
    return `<p class="ide-var-empty">The application is not running. <button type="button" class="ide-link" data-act="rerun">Rerun '${esc(run)}'</button></p>`;
  return v.rows
    .map((r) => {
      const twisty = r.key
        ? `<button type="button" class="ide-var-tw" data-act="open" data-key="${esc(r.key)}" aria-expanded="${r.open ? 'true' : 'false'}" aria-label="${r.open ? 'Collapse' : 'Expand'} ${esc(r.name)}">${CHEVRON}</button>`
        : '<span class="ide-var-tw" aria-hidden="true"></span>';
      const glyph = r.glyph === 'w' ? '<span class="ide-var-g is-w" aria-hidden="true">oo</span>' : `<span class="ide-var-g is-${r.glyph}" aria-hidden="true">${r.glyph}</span>`;
      return (
        `<div class="ide-var" style="--d:${r.depth}">${twisty}${glyph}<span class="ide-var-t">` +
        `<span class="ide-var-n is-${r.nameKind}">${esc(r.name)}</span> = ` +
        (r.type ? `<span class="ide-dim">${esc(r.type)} </span>` : '') +
        `<span class="ide-var-v is-${r.valKind}">${esc(r.val)}</span>` +
        r.links.map((l) => `  ${linkHtml(l)}`).join('') +
        (r.note ? `<span class="ide-dim">  ${esc(r.note)}</span>` : '') +
        '</span></div>'
      );
    })
    .join('');
}

export function framesHtml(v: View): string {
  if (v.done) return '<p class="ide-frame-empty">Frames are not available</p>';
  return v.frames
    .map(
      (f) =>
        `<a class="ide-frame${f.selected ? ' is-on' : ''}" href="${esc(f.href)}"${f.selected ? ' aria-current="true"' : ''}>${FRAME}<span>${esc(f.label)}</span><span class="ide-dim">${esc(f.pkg)}</span></a>`,
    )
    .join('');
}

export function consoleHtml(v: View): string {
  return v.console
    .map((c) => `<div class="ide-con${c.dim ? ' ide-dim' : ''}"><span>${esc(c.text)}</span>${c.link ? ` ${linkHtml(c.link)}` : ''}</div>`)
    .join('');
}
