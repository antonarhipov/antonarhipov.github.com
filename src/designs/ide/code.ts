/**
 * Source rendering for the editor: a small Kotlin tokenizer and the HTML for code lines.
 * Pure string work, so the same output is produced at build time and (if ever needed) in the browser.
 */
import type { LineDecor } from './debugger';

export type Tok = { t: string; k: string; href?: string };

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const KEYWORDS = new Set(['package', 'import', 'fun', 'val', 'object', 'class', 'data']);
const SOFT_ITALIC = new Set(['listOf', 'mapOf']);

/**
 * Tokenize one line of the Kotlin this site generates.
 * `links` maps an exact token ("Blog", or a quoted string literal) to an href, the way
 * Ctrl+click on a symbol navigates in the IDE.
 */
export function kotlin(line: string, links: Record<string, string> = {}): Tok[] {
  if (/^\s*\/\//.test(line)) return [{ t: line, k: 'com' }];
  if (/^\s*(\/\*\*|\*)/.test(line)) return [{ t: line, k: 'doc' }];
  const out: Tok[] = [];
  const re = /"(?:[^"\\]|\\.)*"|[A-Za-z_]\w*|\d+|\s+|./g;
  let m: RegExpExecArray | null;
  let prev = '';
  while ((m = re.exec(line))) {
    const t = m[0];
    const rest = line.slice(re.lastIndex);
    let k = '';
    if (t[0] === '"') k = 'str';
    else if (/^\d/.test(t)) k = 'num';
    else if (KEYWORDS.has(t)) k = 'key';
    else if (prev === 'fun') k = 'fn';
    else if (SOFT_ITALIC.has(t)) k = 'ext';
    else if (t === 'it') k = 'it';
    else if (t === 'category' && prev === '.') k = 'prop';
    else if (/^[a-z]\w*$/.test(t) && /^ = /.test(rest) && prev !== 'val') k = 'named';
    if (/\S/.test(t)) prev = t;
    const href = links[t];
    const last = out[out.length - 1];
    if (!href && last && !last.href && last.k === k) last.t += t;
    else out.push(href ? { t, k, href } : { t, k });
  }
  return out;
}

const tokHtml = (tok: Tok) => {
  const cls = tok.k ? ` class="ide-tk-${tok.k}"` : '';
  if (tok.href) return `<a${cls} href="${esc(tok.href)}">${esc(tok.t)}</a>`;
  return tok.k ? `<span${cls}>${esc(tok.t)}</span>` : esc(tok.t);
};

export type CodeOptions = {
  /** File name shown in the tab, e.g. "Home.kt". Client scripts find the editor by it. */
  file: string;
  lines: string[];
  links?: Record<string, string>;
  /** Decorations per 1-based line number (debugger state). */
  decor?: Record<number, LineDecor>;
  /** Lines that can hold a breakpoint (1-based). Their gutter cell becomes a button. */
  breakable?: number[];
  /** 1-based line that shows the green run arrow. */
  runLine?: number;
  /** Extra attributes per line, e.g. a category for filtering. */
  attrs?: Record<number, Record<string, string>>;
};

/** One <div class="ide-ln"> per source line. Whitespace is significant, so this is built as a string. */
export function codeHtml(o: CodeOptions): string {
  const breakable = new Set(o.breakable ?? []);
  return o.lines
    .map((src, i) => {
      const n = i + 1;
      const d = o.decor?.[n] ?? {};
      const cls = ['ide-ln', d.exec && 'is-exec', d.caller && 'is-caller', d.bp && 'is-bp', d.bp && d.live && 'is-live']
        .filter(Boolean)
        .join(' ');
      const extra = Object.entries(o.attrs?.[n] ?? {})
        .map(([k, v]) => ` ${k}="${esc(v)}"`)
        .join('');
      const run = o.runLine === n ? '<svg class="ide-gut-run" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24"><path d="m6 4 14 8-14 8z" fill="currentColor"/></svg>' : '';
      const cell = `<span class="ide-gut-n">${n}</span><span class="ide-gut-dot" aria-hidden="true"></span>${run}`;
      const gutter = breakable.has(n)
        ? `<button type="button" class="ide-gut" data-act="bp" data-line="${n}" aria-pressed="${d.bp ? 'true' : 'false'}" aria-label="Breakpoint at line ${n}">${cell}</button>`
        : `<span class="ide-gut">${cell}</span>`;
      const code = kotlin(src, o.links).map(tokHtml).join('');
      return `<div class="${cls}" data-line="${n}"${extra}>${gutter}<span class="ide-src">${code}</span><span class="ide-inl" data-inl>${esc(d.inline ?? '')}</span></div>`;
    })
    .join('');
}
