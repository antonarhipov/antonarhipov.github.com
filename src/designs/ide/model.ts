/**
 * The site as an IDE project: which "files" exist, the Kotlin sources generated from the
 * real content, the Project tree, and the data behind the debug session of Home.kt.
 * Build-time only.
 */
import {
  art,
  getPosts,
  getProjects,
  getTalks,
  groupProjects,
  isoDate,
  music,
  person,
  sections,
  socials,
  speaking,
} from '@/designs/shared/site';
import { link, PACKAGE, PROJECT_NAME, RUN_CONFIG } from './config';
import type { DebugData, TopVar, VarNode } from './debugger';

export type SiteFile = { name: string; kind: 'kt' | 'md'; href: string; dir: string[] };

export type TreeNode =
  | { type: 'dir'; key: string; label: string; note?: string; open: boolean; root?: boolean; children: TreeNode[] }
  | { type: 'file'; file: SiteFile }
  | { type: 'ext'; label: string; href: string };

export type Source = {
  file: SiteFile;
  lines: string[];
  links: Record<string, string>;
  attrs?: Record<number, Record<string, string>>;
};

const kstr = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const SPARK = '▁▂▃▄▅▆▇█';

async function build() {
  const [posts, talks, projects] = await Promise.all([getPosts(), getTalks(), getProjects()]);
  const groups = groupProjects(projects);

  const files = {
    home: { name: 'Home.kt', kind: 'kt', href: link('/'), dir: [] } as SiteFile,
    blog: { name: 'Blog.kt', kind: 'kt', href: link('/blog/'), dir: ['blog'] } as SiteFile,
    talks: { name: 'Talks.kt', kind: 'kt', href: link('/talks/'), dir: ['talks'] } as SiteFile,
    stage: { name: 'Stage.kt', kind: 'kt', href: `${link('/talks/')}#stage`, dir: ['talks'] } as SiteFile,
    projects: { name: 'Projects.kt', kind: 'kt', href: link('/projects/'), dir: ['projects'] } as SiteFile,
    music: { name: 'README.md', kind: 'md', href: link('/music/'), dir: ['music'] } as SiteFile,
    art: { name: 'README.md', kind: 'md', href: link('/art/'), dir: ['art'] } as SiteFile,
  };
  const postFile = (id: string): SiteFile => ({ name: `${id}.md`, kind: 'md', href: link(`/blog/${id}/`), dir: ['blog'] });
  const talkFile = (id: string): SiteFile => ({ name: `${id}.md`, kind: 'md', href: link(`/talks/${id}/`), dir: ['talks'] });
  const projectFile = (id: string, category: string): SiteFile => ({
    name: `${id}.md`,
    kind: 'md',
    href: link(`/projects/${id}/`),
    dir: ['projects', slug(category)],
  });

  // ---- Kotlin sources -------------------------------------------------------------------
  const homeLines = [
    `package ${PACKAGE}`,
    '',
    '/**',
    ` * ${person.role}.`,
    ` * ${person.tagline}`,
    ' */',
    'fun main() {',
    `    val anton = DeveloperAdvocate(company = "JetBrains")`,
    '    val topics = Topics.current()',
    '',
    '    val writing = Blog.posts()',
    '    val talks = Talks.recent()',
    '    val projects = Projects.all().groupBy { it.category }',
    '    val stage = Stage.history()',
    '    val offDuty = listOf(Music, Art)',
    '',
    '    anton.inviteToSpeak(via = "LinkedIn")',
    '}',
  ];
  const lineOf = (needle: string) => homeLines.findIndex((l) => l.includes(needle)) + 1;
  const L = {
    main: lineOf('fun main()'),
    anton: lineOf('val anton'),
    topics: lineOf('val topics'),
    writing: lineOf('val writing'),
    talks: lineOf('val talks'),
    projects: lineOf('val projects'),
    stage: lineOf('val stage'),
    offDuty: lineOf('val offDuty'),
    invite: lineOf('inviteToSpeak'),
  };
  const home: Source = {
    file: files.home,
    lines: homeLines,
    links: {
      Blog: files.blog.href,
      Talks: files.talks.href,
      Projects: files.projects.href,
      Stage: files.stage.href,
      Music: files.music.href,
      Art: files.art.href,
    },
  };

  // Descriptions ride along as comments, wrapped so a line fits the editor without scrolling.
  const comment = (text: string | undefined, indent: string, width = 64) => {
    const out: string[] = [];
    let line = '';
    for (const word of (text ?? '').split(/\s+/).filter(Boolean)) {
      if (line && line.length + word.length + 1 > width) {
        out.push(`${indent}// ${line}`);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    if (line) out.push(`${indent}// ${line}`);
    return out;
  };
  const I2 = '        ';
  const I3 = '            ';

  const blog: Source = {
    file: files.blog,
    lines: [
      `package ${PACKAGE}`,
      '',
      'object Blog {',
      '    fun posts() = listOf(',
      ...posts.flatMap((p, i) => [
        ...(i > 0 ? [''] : []),
        ...comment(p.data.description, I2),
        `${I2}Post(`,
        `${I3}title = ${kstr(p.data.title)},`,
        `${I3}date = "${isoDate(p.data.date)}",`,
        ...(p.data.tags.length ? [`${I3}tags = listOf(${p.data.tags.map(kstr).join(', ')}),`] : []),
        `${I2}),`,
      ]),
      '    )',
      '}',
    ],
    links: Object.fromEntries(posts.map((p) => [kstr(p.data.title), postFile(p.id).href])),
  };

  const talksSrc: Source = {
    file: files.talks,
    lines: [
      `package ${PACKAGE}`,
      '',
      'object Talks {',
      '    fun recent() = listOf(',
      ...talks.flatMap((t, i) => [
        ...(i > 0 ? [''] : []),
        ...comment(t.data.summary, I2),
        `${I2}Talk(`,
        `${I3}title = ${kstr(t.shortTitle)},`,
        ...(t.event ? [`${I3}event = ${kstr(t.event)},`] : []),
        `${I2}),`,
      ]),
      '    )',
      '}',
    ],
    links: Object.fromEntries(talks.map((t) => [kstr(t.shortTitle), talkFile(t.id).href])),
  };

  const yearRows: string[] = [];
  for (let i = 0; i < speaking.byYear.length; i += 6)
    yearRows.push(`            ${speaking.byYear.slice(i, i + 6).map((y) => `${y.year} to ${y.count}`).join(', ')},`);
  const stage: Source = {
    file: files.stage,
    lines: [
      `package ${PACKAGE}`,
      '',
      'object Stage {',
      '    fun history() = SpeakingHistory(',
      `        appearances = ${speaking.appearances}, conferences = ${speaking.conferenceCount},`,
      '        byYear = mapOf(',
      ...yearRows,
      '        ),',
      '        events = listOf(',
      ...speaking.conferences.map((c) => `            Conference(${kstr(c.name)}, ${c.years.join(', ')}),`),
      '        ),',
      '    )',
      '}',
    ],
    links: {},
  };

  const projectsHead = [`package ${PACKAGE}`, '', 'object Projects {', '    fun all() = listOf('];
  const projectRows = groups.flatMap((g) =>
    g.projects.flatMap((p) => [
      { text: '', cat: g.name },
      ...comment(p.data.description, I2).map((text) => ({ text, cat: g.name })),
      ...(p.data.title.length + p.data.category.length > 40
        ? [`${I2}Project(`, `${I3}${kstr(p.data.title)},`, `${I3}category = ${kstr(p.data.category)},`, `${I2}),`]
        : [`${I2}Project(${kstr(p.data.title)}, category = ${kstr(p.data.category)}),`]
      ).map((text) => ({ text, cat: g.name })),
    ]),
  ).slice(1);
  const projectsSrc: Source = {
    file: files.projects,
    lines: [...projectsHead, ...projectRows.map((r) => r.text), '    )', '}'],
    links: Object.fromEntries(projects.map((p) => [kstr(p.data.title), projectFile(p.id, p.data.category).href])),
    attrs: Object.fromEntries(projectRows.map((r, i) => [projectsHead.length + i + 1, { 'data-cat': r.cat }])),
  };

  // ---- Project tree ---------------------------------------------------------------------
  const tree = (current: SiteFile): TreeNode[] => {
    const inDir = (...dir: string[]) => dir.every((d, i) => current.dir[i] === d);
    return [
      {
        type: 'dir',
        key: 'root',
        label: PROJECT_NAME,
        note: 'sources root',
        root: true,
        open: true,
        children: [
          {
            type: 'dir',
            key: 'blog',
            label: 'blog',
            open: true,
            children: [{ type: 'file', file: files.blog }, ...posts.map((p) => ({ type: 'file' as const, file: postFile(p.id) }))],
          },
          {
            type: 'dir',
            key: 'talks',
            label: 'talks',
            open: true,
            children: [
              { type: 'file', file: files.talks },
              { type: 'file', file: files.stage },
              ...talks.map((t) => ({ type: 'file' as const, file: talkFile(t.id) })),
            ],
          },
          {
            type: 'dir',
            key: 'projects',
            label: 'projects',
            open: true,
            children: [
              { type: 'file', file: files.projects },
              ...groups.map((g) => ({
                type: 'dir' as const,
                key: `projects/${slug(g.name)}`,
                label: slug(g.name),
                note: String(g.projects.length),
                open: inDir('projects', slug(g.name)),
                children: g.projects.map((p) => ({ type: 'file' as const, file: projectFile(p.id, p.data.category) })),
              })),
            ],
          },
          {
            type: 'dir',
            key: 'music',
            label: 'music',
            open: true,
            children: [
              { type: 'file', file: files.music },
              ...music.tracks.map((t) => ({ type: 'ext' as const, label: t.url.split('/').pop() ?? t.title, href: t.url })),
            ],
          },
          {
            type: 'dir',
            key: 'art',
            label: 'art',
            open: true,
            children: [
              { type: 'file', file: files.art },
              { type: 'ext', label: art.instagramHandle.replace('@', ''), href: art.instagramUrl },
            ],
          },
          { type: 'file', file: files.home },
        ],
      },
    ];
  };

  // ---- Debug session of Home.kt ---------------------------------------------------------
  const exec = [L.anton, L.topics, L.writing, L.talks, L.projects, L.stage, L.offDuty, L.invite];
  const after = (line: number) => exec.indexOf(line);
  const peak = Math.max(...speaking.byYear.map((y) => y.count));
  const spark = speaking.byYear.map((y) => SPARK[Math.min(7, Math.round((y.count / peak) * 7))]).join('');
  const stageVal = `${speaking.appearances} appearances at ${speaking.conferenceCount} conferences`;

  const vars: TopVar[] = [
    {
      after: after(L.anton),
      key: 'anton',
      name: 'anton',
      type: '{DeveloperAdvocate}',
      val: kstr(person.name),
      valKind: 'str',
      children: [
        { name: 'name', val: kstr(person.name), valKind: 'str' },
        { name: 'role', val: kstr(person.role), valKind: 'str' },
        { name: 'tagline', val: kstr(person.tagline), valKind: 'str' },
        {
          key: 'anton.links',
          name: 'links',
          type: '{Map}',
          val: `size = ${socials.length}`,
          children: socials.map((s) => ({
            name: kstr(s.label),
            nameKind: 'str' as const,
            val: kstr(host(s.href)),
            valKind: 'str' as const,
            links: [{ label: 'Open', href: s.href, ext: true }],
          })),
        },
      ],
    },
    {
      after: after(L.topics),
      key: 'topics',
      name: 'topics',
      type: '{List}',
      val: `size = ${person.topics.length}`,
      children: person.topics.map((t, i) => ({ name: `[${i}]`, val: kstr(t), valKind: 'str' as const })),
    },
    {
      after: after(L.writing),
      key: 'writing',
      name: 'writing',
      type: '{List}',
      val: `size = ${posts.length}`,
      children: posts.map((p, i) => ({
        name: `[${i}]`,
        type: '{Post}',
        val: kstr(p.data.title),
        valKind: 'str' as const,
        note: [isoDate(p.data.date), ...p.data.tags].join(' · '),
        links: [{ label: 'Read', href: postFile(p.id).href }],
      })),
    },
    {
      after: after(L.talks),
      key: 'talks',
      name: 'talks',
      type: '{List}',
      val: `size = ${talks.length}`,
      children: talks.map((t, i) => ({
        name: `[${i}]`,
        type: '{Talk}',
        val: kstr(t.shortTitle),
        valKind: 'str' as const,
        note: t.event,
        links: [
          { label: 'Open', href: talkFile(t.id).href },
          ...(t.data.videoUrl ? [{ label: 'Watch', href: t.data.videoUrl, ext: true }] : []),
        ],
      })),
    },
    {
      after: after(L.projects),
      key: 'projects',
      name: 'projects',
      type: '{Map}',
      val: `size = ${groups.length}`,
      note: `${projects.length} projects`,
      children: groups.map((g) => ({
        key: `projects.${slug(g.name)}`,
        name: kstr(g.name),
        nameKind: 'str' as const,
        type: '{List}',
        val: `size = ${g.projects.length}`,
        closedNote: g.projects.map((p) => p.data.title).join(', '),
        children: g.projects.map((p, i) => ({
          name: `[${i}]`,
          type: '{Project}',
          val: kstr(p.data.title),
          valKind: 'str' as const,
          links: [{ label: 'Open', href: projectFile(p.id, p.data.category).href }],
        })),
      })),
    },
    {
      after: after(L.stage),
      key: 'stage',
      name: 'stage',
      type: '{SpeakingHistory}',
      val: stageVal,
      note: `${speaking.firstYear}..${speaking.lastYear}`,
      children: [
        { name: 'appearances', val: String(speaking.appearances), valKind: 'num' },
        { name: 'conferences', val: String(speaking.conferenceCount), valKind: 'num' },
        {
          key: 'stage.byYear',
          name: 'byYear',
          type: '{Map}',
          val: `size = ${speaking.byYear.length}`,
          note: spark,
          children: speaking.byYear.map((y) => ({ name: String(y.year), nameKind: 'num' as const, val: String(y.count), valKind: 'num' as const })),
        },
      ] as VarNode[],
    },
    {
      after: after(L.offDuty),
      key: 'offDuty',
      name: 'offDuty',
      type: '{List}',
      val: 'size = 2',
      children: [
        { name: '[0]', type: '{Music}', val: kstr(sections.music.title), valKind: 'str', links: [{ label: 'Open', href: files.music.href }] },
        { name: '[1]', type: '{Art}', val: kstr(sections.art.title), valKind: 'str', links: [{ label: 'Open', href: files.art.href }] },
      ],
    },
  ];

  const scope = {
    anton: {
      name: person.name,
      role: person.role,
      tagline: person.tagline,
      links: Object.fromEntries(socials.map((s) => [s.label, host(s.href)])),
    },
    topics: [...person.topics],
    writing: posts.map((p) => p.data.title),
    talks: talks.map((t) => t.shortTitle),
    projects: Object.fromEntries(groups.map((g) => [g.name, g.projects.map((p) => p.data.title)])),
    stage: {
      appearances: speaking.appearances,
      conferences: speaking.conferenceCount,
      byYear: Object.fromEntries(speaking.byYear.map((y) => [y.year, y.count])),
    },
    offDuty: [sections.music.title, sections.art.title],
  };

  const fnLine = (src: Source) => src.lines.findIndex((l) => /^\s*fun /.test(l)) + 1;
  const fnText = (src: Source) => src.lines[fnLine(src) - 1].trim();
  const debug: DebugData = {
    homeFile: files.home.name,
    homeHref: files.home.href,
    pkg: PACKAGE,
    run: RUN_CONFIG,
    exec,
    into: {
      [L.writing]: { file: files.blog.name, href: files.blog.href, fn: 'posts', line: fnLine(blog), text: fnText(blog), owner: 'Blog' },
      [L.talks]: { file: files.talks.name, href: files.talks.href, fn: 'recent', line: fnLine(talksSrc), text: fnText(talksSrc), owner: 'Talks' },
      [L.projects]: { file: files.projects.name, href: files.projects.href, fn: 'all', line: fnLine(projectsSrc), text: fnText(projectsSrc), owner: 'Projects' },
      [L.stage]: { file: files.stage.name, href: files.stage.href, fn: 'history', line: fnLine(stage), text: fnText(stage), owner: 'Stage' },
    },
    inline: {
      [L.anton]: `anton: ${person.name}`,
      [L.topics]: `topics: size = ${person.topics.length}`,
      [L.writing]: `writing: size = ${posts.length}`,
      [L.talks]: `talks: size = ${talks.length}`,
      [L.projects]: `projects: size = ${groups.length}`,
      [L.stage]: `stage: ${stageVal}`,
      [L.offDuty]: 'offDuty: size = 2',
    },
    docRow: {
      [L.anton]: 'anton',
      [L.topics]: 'topics',
      [L.writing]: 'writing',
      [L.talks]: 'talks',
      [L.projects]: 'projects',
      [L.stage]: 'stage',
      [L.offDuty]: 'offDuty',
      [L.invite]: 'invite',
    },
    source: Object.fromEntries(exec.map((n) => [n, homeLines[n - 1].trim()])),
    vars,
    scope,
    invite: { href: person.inviteUrl, display: host(person.inviteUrl) },
    defaultBps: [L.projects, L.invite],
  };

  /** Every file that can be opened, for Search Everywhere. */
  const index = [
    files.home,
    files.blog,
    ...posts.map((p) => ({ ...postFile(p.id), title: p.data.title })),
    files.talks,
    files.stage,
    ...talks.map((t) => ({ ...talkFile(t.id), title: t.shortTitle })),
    files.projects,
    ...projects.map((p) => ({ ...projectFile(p.id, p.data.category), title: p.data.title })),
    { ...files.music, title: sections.music.title },
    { ...files.art, title: sections.art.title },
  ].map((f) => ({ name: f.name, path: [...f.dir, f.name].join('/'), href: f.href, kind: f.kind, title: (f as { title?: string }).title ?? '' }));

  return {
    posts,
    talks,
    projects,
    groups,
    files,
    postFile,
    talkFile,
    projectFile,
    sources: { home, blog, talks: talksSrc, stage, projects: projectsSrc },
    homeRunLine: L.main,
    tree,
    debug,
    index,
  };
}

let cached: ReturnType<typeof build> | undefined;
export const getModel = () => (cached ??= build());
export type Model = Awaited<ReturnType<typeof build>>;
