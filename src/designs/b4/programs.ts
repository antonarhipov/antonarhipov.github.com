/** The program each file page runs. All text comes from the shared site content. */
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
  soundcloudEmbed,
  speaking,
  youtubeEmbed,
} from '@/designs/shared/site';
import { link } from './config';
import { buildProgram, strLink, type Kid, type LineDef } from './program';

/** Hero stands for the first lines of the file (package and doc comment), so code starts here. */
const FIRST = 7;

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');
/** SoundCloud's player takes an accent colour: use the breakpoint red, not its orange. */
const player = (id: string) => soundcloudEmbed(id).replace('color=%23ff5500', 'color=%23c62d22');

const stageKids = (): Kid[] => [
  { k: 'appearances', v: `${speaking.appearances}, from ${speaking.firstYear} to ${speaking.lastYear}` },
  { k: 'conferences', v: String(speaking.conferenceCount) },
  { k: 'busiest year', v: `${speaking.busiest.year}, with ${speaking.busiest.count}` },
  { bars: true },
];

export const postDoc = (id: string) => link(`/blog/${id}/`);
export const talkDoc = (id: string) => link(`/talks/${id}/`);
export const projectDoc = (id: string) => link(`/projects/${id}/`);

export async function homeProgram() {
  const [posts, talks, projects] = await Promise.all([getPosts(), getTalks(), getProjects()]);
  const groups = groupProjects(projects);
  const lines: LineDef[] = [
    { code: ['fun main() {'] },
    {
      code: ['    val anton = DeveloperAdvocate("JetBrains")'],
      exec: true,
      inline: `anton: ${person.name}`,
      assign: {
        id: 'anton',
        name: 'anton',
        summary: '{DeveloperAdvocate}',
        kids: [
          { k: 'name', v: person.name },
          { k: 'role', v: person.role },
          { k: 'tagline', v: person.tagline },
          { k: 'links', items: socials.map((s) => ({ t: s.label, href: s.href, ext: true })) },
        ],
      },
    },
    {
      code: ['    val topics = Topics.current()'],
      exec: true,
      inline: `topics: size = ${person.topics.length}`,
      assign: {
        id: 'topics',
        name: 'topics',
        summary: `size = ${person.topics.length}`,
        kids: person.topics.map((t, i) => ({ k: `[${i}]`, v: t })),
      },
    },
    {},
    {
      code: ['    val writing = ', { t: 'Blog.posts()', href: link('/blog/') }],
      exec: true,
      into: { href: link('/blog/') },
      inline: `writing: size = ${posts.length}`,
      assign: {
        id: 'writing',
        name: 'writing',
        summary: `size = ${posts.length}`,
        kids: posts.map((p) => ({
          k: [isoDate(p.data.date), ...p.data.tags].join(', '),
          items: [{ t: p.data.title, href: postDoc(p.id) }],
        })),
      },
    },
    {
      code: ['    val talks = ', { t: 'Talks.recent()', href: link('/talks/') }],
      exec: true,
      into: { href: link('/talks/') },
      inline: `talks: size = ${talks.length}`,
      assign: {
        id: 'talks',
        name: 'talks',
        summary: `size = ${talks.length}`,
        kids: talks.map((t) => ({ k: t.event, items: [{ t: t.shortTitle, href: talkDoc(t.id) }] })),
      },
    },
    {
      code: ['    val projects = ', { t: 'Projects.all()', href: link('/projects/') }],
      exec: true,
      bp: true,
      into: { href: link('/projects/') },
      inline: `projects: size = ${projects.length}`,
      assign: {
        id: 'projects',
        name: 'projects',
        summary: `size = ${projects.length}`,
        kids: groups.map((g) => ({
          k: g.name,
          items: g.projects.map((p) => ({ t: p.data.title, href: projectDoc(p.id) })),
        })),
      },
    },
    {
      code: ['    val stage = ', { t: 'Stage.history()', href: `${link('/talks/')}#history` }],
      exec: true,
      into: { href: `${link('/talks/')}#history`, at: 'history' },
      inline: `stage: ${speaking.appearances} appearances, ${speaking.conferenceCount} conferences`,
      assign: {
        id: 'stage',
        name: 'stage',
        summary: `${speaking.appearances} appearances`,
        kids: [...stageKids(), { k: 'all conferences', items: [{ t: 'Talks.kt', href: `${link('/talks/')}#history` }] }],
      },
    },
    {
      code: ['    val offDuty = listOf(', { t: 'Music', href: link('/music/') }, ', ', { t: 'Art', href: link('/art/') }, ')'],
      exec: true,
      into: { href: link('/music/') },
      inline: 'offDuty: [Music, Art]',
      assign: {
        id: 'offDuty',
        name: 'offDuty',
        summary: '[Music, Art]',
        kids: [
          {
            k: 'music',
            v: sections.music.title,
            items: [
              { t: 'Music.kt', href: link('/music/') },
              { t: 'SoundCloud ↗', href: music.soundcloudProfile, ext: true },
            ],
          },
          {
            k: 'art',
            v: sections.art.title,
            items: [
              { t: 'Art.kt', href: link('/art/') },
              { t: `${art.instagramHandle} ↗`, href: art.instagramUrl, ext: true },
            ],
          },
        ],
      },
    },
    {},
    { code: ['    anton.', { t: 'inviteToSpeak()', href: person.inviteUrl, ext: true }], exec: true, bp: true },
    { code: ['}'] },
  ];
  return buildProgram(lines, FIRST);
}

export async function blogProgram() {
  const posts = await getPosts();
  const lines: LineDef[] = [
    { code: ['fun main() = blog {'] },
    ...posts.map(
      (p, i): LineDef => ({
        code: ['    post(', strLink(p.data.title, postDoc(p.id)), `, date = "${isoDate(p.data.date)}")`],
        exec: true,
        into: { href: postDoc(p.id) },
        inline: `posts: size = ${i + 1}`,
        assign: {
          id: `post-${p.id}`,
          name: `posts[${i}]`,
          summary: p.data.title,
          kids: [
            ...(p.data.preview ? [{ img: { src: p.data.preview, alt: p.data.previewAlt } }] : []),
            { k: 'description', v: p.data.description },
            { k: 'date', v: isoDate(p.data.date) },
            ...(p.data.tags.length ? [{ k: 'tags', v: p.data.tags.join(', ') }] : []),
            { k: 'read', items: [{ t: `${p.id}.md`, href: postDoc(p.id) }] },
          ],
        },
      }),
    ),
    { code: ['}'] },
  ];
  return buildProgram(lines, FIRST);
}

export async function talksProgram() {
  const talks = await getTalks();
  const lines: LineDef[] = [
    { code: ['fun main() = stage {'] },
    ...talks.map(
      (t, i): LineDef => ({
        code: ['    talk(', strLink(t.shortTitle, talkDoc(t.id)), ')'],
        exec: true,
        into: { href: talkDoc(t.id) },
        inline: t.event ? `at ${t.event}` : `talks: size = ${i + 1}`,
        assign: {
          id: `talk-${t.id}`,
          name: `talks[${i}]`,
          summary: t.event ?? t.shortTitle,
          kids: [
            { img: { src: t.data.preview, alt: t.data.previewAlt } },
            { k: 'title', v: t.data.title },
            ...(t.data.summary ? [{ k: 'summary', v: t.data.summary }] : []),
            ...(t.data.tags.length ? [{ k: 'tags', v: t.data.tags.join(', ') }] : []),
            {
              k: 'links',
              items: [
                { t: `${t.id}.md`, href: talkDoc(t.id) },
                ...(t.data.videoUrl ? [{ t: 'Watch ↗', href: t.data.videoUrl, ext: true }] : []),
                ...(t.data.slidesUrl ? [{ t: 'Slides ↗', href: t.data.slidesUrl, ext: true }] : []),
              ],
            },
          ],
        },
      }),
    ),
    {},
    {
      code: [`    history(from = ${speaking.firstYear}, to = ${speaking.lastYear})`],
      exec: true,
      label: 'history',
      inline: `${speaking.appearances} appearances, ${speaking.conferenceCount} conferences`,
      assign: {
        id: 'history',
        name: 'history',
        summary: `${speaking.appearances} appearances`,
        kids: [...stageKids(), { k: 'all conferences', items: [{ t: 'Speaking history', href: '#history' }] }],
      },
    },
    { code: ['}'] },
  ];
  return { ...buildProgram(lines, FIRST), talks };
}

export async function projectsProgram() {
  const projects = await getProjects();
  const groups = groupProjects(projects);
  let n = 0;
  const lines: LineDef[] = [
    { code: ['fun main() = workshop {'] },
    ...groups.flatMap((g): LineDef[] => [
      { code: [`    category("${g.name}") {`], cat: g.name, foldHead: true },
      ...g.projects.map((p): LineDef => {
        const i = n++;
        return {
          code: ['        project(', strLink(p.data.title, projectDoc(p.id)), ')'],
          exec: true,
          cat: g.name,
          into: { href: projectDoc(p.id) },
          inline: p.data.tags.slice(0, 2).join(', ') || undefined,
          assign: {
            id: `project-${p.id}`,
            name: `projects[${i}]`,
            summary: p.data.title,
            kids: [
              { cover: p },
              { k: 'description', v: p.data.description },
              { k: 'category', v: g.name },
              ...(p.data.tags.length ? [{ k: 'tags', v: p.data.tags.join(', ') }] : []),
              {
                k: 'links',
                items: [
                  { t: `${p.id}.md`, href: projectDoc(p.id) },
                  ...(p.data.liveUrl ? [{ t: `${host(p.data.liveUrl)} ↗`, href: p.data.liveUrl, ext: true }] : []),
                  ...(p.data.url ? [{ t: `${host(p.data.url)} ↗`, href: p.data.url, ext: true }] : []),
                ],
              },
            ],
          },
        };
      }),
      { code: ['    }'], cat: g.name },
    ]),
    { code: ['}'] },
  ];
  return { ...buildProgram(lines, FIRST), projects, groups };
}

export function musicProgram() {
  const lines: LineDef[] = [
    { code: ['fun main() = setup {'] },
    {
      code: [`    video(youtube = "${music.videoId}")`],
      exec: true,
      inline: 'video: YouTube',
      assign: {
        id: 'video',
        name: 'video',
        summary: 'YouTube',
        kids: [
          { embed: { src: youtubeEmbed(music.videoId), title: `${sections.music.title}: video`, kind: 'video' } },
          { k: 'links', items: [{ t: 'Watch on YouTube ↗', href: `https://www.youtube.com/watch?v=${music.videoId}`, ext: true }] },
        ],
      },
    },
    ...music.tracks.map(
      (t, i): LineDef => ({
        code: ['    track(', strLink(t.title, t.url, true), ')'],
        exec: true,
        inline: `tracks: size = ${i + 1}`,
        assign: {
          id: `track-${t.id}`,
          name: `tracks[${i}]`,
          summary: t.title,
          kids: [
            { embed: { src: player(t.id), title: `${t.title} on SoundCloud`, kind: 'audio' } },
            { k: 'links', items: [{ t: 'Open on SoundCloud ↗', href: t.url, ext: true }] },
          ],
        },
      }),
    ),
    {},
    ...music.gear.map(
      (g, i): LineDef => ({
        code: [`    gear("${g}")`],
        exec: true,
        inline: `gear: size = ${i + 1}`,
        assign: { id: 'gear', name: 'gear', summary: `size = ${i + 1}`, kids: [{ k: `[${i}]`, v: g }] },
      }),
    ),
    { code: ['}'] },
  ];
  return buildProgram(lines, FIRST);
}

export function artProgram() {
  const lines: LineDef[] = [
    { code: ['fun main() = sheet {'] },
    ...art.howItsMade.map(
      (text, i): LineDef => ({
        code: [`    howItsMade(step = ${i + 1})`],
        exec: true,
        inline: `howItsMade: size = ${i + 1}`,
        assign: { id: 'how', name: 'howItsMade', summary: `size = ${i + 1}`, kids: [{ k: `[${i}]`, v: text }] },
      }),
    ),
    {
      code: [`    video(youtube = "${art.videoId}")`],
      exec: true,
      inline: 'video: YouTube',
      assign: {
        id: 'video',
        name: 'video',
        summary: 'YouTube',
        kids: [
          { embed: { src: youtubeEmbed(art.videoId), title: `${sections.art.title}: how it's made`, kind: 'video' } },
          { k: 'links', items: [{ t: 'Watch on YouTube ↗', href: `https://www.youtube.com/watch?v=${art.videoId}`, ext: true }] },
        ],
      },
    },
    {},
    ...art.tools.map(
      (tool, i): LineDef => ({
        code: [`    tool("${tool}")`],
        exec: true,
        inline: `tools: size = ${i + 1}`,
        assign: { id: 'tools', name: 'tools', summary: `size = ${i + 1}`, kids: [{ k: `[${i}]`, v: tool }] },
      }),
    ),
    {},
    {
      code: ['    follow(', strLink(art.instagramHandle, art.instagramUrl, true), ')'],
      exec: true,
      inline: 'instagram: Instagram',
      assign: {
        id: 'instagram',
        name: 'instagram',
        summary: art.instagramHandle,
        kids: [
          { k: 'profile', items: [{ t: `${art.instagramHandle} ↗`, href: art.instagramUrl, ext: true }] },
          { k: 'a piece', items: [{ t: `${host(art.instagramPost)}${new URL(art.instagramPost).pathname} ↗`, href: art.instagramPost, ext: true }] },
        ],
      },
    },
    { code: ['}'] },
  ];
  return buildProgram(lines, FIRST);
}
