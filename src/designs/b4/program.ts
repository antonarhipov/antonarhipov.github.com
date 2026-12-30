/**
 * The "program" each file page shows: code lines, which of them can be stepped,
 * and what each step puts into the Variables panel. Built on the server, rendered
 * as plain HTML (every link works without JavaScript), then driven by debugger.ts.
 */
import type { ImageMetadata } from 'astro';
import type { Project } from '@/designs/shared/site';

export type Link = { t: string; href: string; ext?: boolean; current?: boolean };
/** A piece of a code line: plain source, or source that is also a link. */
export type Seg = string | Link;

export type Kid = {
  /** small label above the value */
  k?: string;
  /** plain text value */
  v?: string;
  /** links, comma separated */
  items?: Link[];
  img?: { src: ImageMetadata; alt: string };
  /** a project's illustrated cover, in this design's colours */
  cover?: Project;
  embed?: { src: string; title: string; kind: 'video' | 'audio' };
  /** speaking-history bar chart */
  bars?: boolean;
};

export type Assign = { id: string; name: string; summary: string; kids?: Kid[] };

export type LineDef = {
  code?: Seg[];
  /** a line the debugger can pause on */
  exec?: boolean;
  /** starts with a breakpoint */
  bp?: boolean;
  /** Step Into target */
  into?: { href: string; at?: string };
  /** name another file can ask to start at (Step Into with `at`) */
  label?: string;
  /** inline value shown after the line has run */
  inline?: string;
  /** what the line puts into Variables */
  assign?: Assign;
  /** fold group (projects by category) */
  cat?: string;
  foldHead?: boolean;
};

export type Tok = { t: string; cls: string; href?: string; ext?: boolean };

export type BuiltLine = Omit<LineDef, 'code' | 'assign'> & {
  n: number;
  toks: Tok[];
  /** index among exec lines, -1 for the rest */
  x: number;
  varId?: string;
};

export type BuiltVar = {
  id: string;
  name: string;
  /** exec index of the line that first assigns it */
  after: number;
  summaries: { after: number; text: string }[];
  kids: (Kid & { after: number })[];
};

const KEYWORDS = new Set(['package', 'fun', 'val', 'object', 'import']);
const ITALIC = new Set(['listOf', 'mapOf']);

/** Presentation-mode Kotlin: no syntax colour, only weight, italics and softer strings. */
function tokenize(segs: Seg[]): Tok[] {
  const out: Tok[] = [];
  let prev = '';
  for (const seg of segs) {
    const text = typeof seg === 'string' ? seg : seg.t;
    const href = typeof seg === 'string' ? undefined : seg.href;
    const ext = typeof seg === 'string' ? undefined : seg.ext;
    const re = /"(?:[^"\\]|\\.)*"|\/\/.*$|[A-Za-z_]\w*|\d+|\s+|./g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const t = m[0];
      let cls = '';
      if (t[0] === '"') cls = 'b4-str';
      else if (t.startsWith('//')) cls = 'b4-cm';
      else if (KEYWORDS.has(t)) cls = 'b4-kw';
      else if (prev === 'fun') cls = 'b4-fn';
      else if (ITALIC.has(t)) cls = 'b4-it';
      if (/\S/.test(t)) prev = t;
      const last = out[out.length - 1];
      if (last && last.cls === cls && last.href === href) last.t += t;
      else out.push({ t, cls, href, ext });
    }
  }
  return out;
}

export function buildProgram(defs: LineDef[], firstLine = 1): { lines: BuiltLine[]; vars: BuiltVar[] } {
  const vars: BuiltVar[] = [];
  let x = -1;
  const lines = defs.map((def, i) => {
    const { code, assign, ...rest } = def;
    const isExec = !!def.exec;
    if (isExec) x += 1;
    if (assign && isExec) {
      let v = vars.find((it) => it.id === assign.id);
      if (!v) {
        v = { id: assign.id, name: assign.name, after: x, summaries: [], kids: [] };
        vars.push(v);
      }
      v.summaries.push({ after: x, text: assign.summary });
      for (const kid of assign.kids ?? []) v.kids.push({ ...kid, after: x });
    }
    return { ...rest, n: firstLine + i, toks: tokenize(code ?? []), x: isExec ? x : -1, varId: assign?.id } satisfies BuiltLine;
  });
  return { lines, vars };
}

/** `"text"` as a code string that is also a link. */
export const strLink = (text: string, href: string, ext = false): Link => ({ t: `"${text}"`, href, ext });
