/**
 * Shared, read-only content for the design versions under /v/*.
 * Everything here comes from the existing site (pages, content collections,
 * speaking-history.json). Designs import from here so all five show the same facts.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { compareTalks } from '@/lib/talks';
import speakingHistory from '@/data/speaking-history.json';

export { default as photo } from '@/assets/anton-speaking.webp';
export { default as inkPortrait } from '@/assets/anton.png';

export const person = {
  name: 'Anton Arhipov',
  role: 'Developer Advocate at JetBrains',
  tagline: 'Exploring how developer tools shape the way we build software.',
  intro:
    'I share practical workflows for debugging, feedback loops, and developer productivity — mostly in the JVM ecosystem. Lately I’ve been experimenting with agentic, AI-assisted workflows and the new ways they change how we design, build, and debug software.',
  topics: ['Developer workflows', 'Developer tooling', 'JVM (Java/Kotlin)'],
  photoAlt: 'Anton Arhipov speaking at a conference',
  inviteUrl: 'https://www.linkedin.com/in/antonarhipov/',
  inviteLabel: 'Invite me to speak',
  footerNote: 'Powered by coffee & analog synths',
};

export const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/antonarhipov/' },
  { label: 'X', href: 'https://x.com/antonarhipov' },
  { label: 'BlueSky', href: 'https://bsky.app/profile/antonarhipov.bsky.social' },
  { label: 'GitHub', href: 'https://github.com/antonarhipov/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@AntonArhipov' },
  { label: 'SpeakerDeck', href: 'https://speakerdeck.com/antonarhipov' },
];

/** Section order and the copy each section page carries on the current site. */
export const sections = {
  blog: {
    path: '/blog/',
    label: 'Blog',
    title: 'Writing',
    lede: 'My thoughts on random aspects of life.',
  },
  talks: {
    path: '/talks/',
    label: 'Talks',
    title: 'Speaking',
    lede: 'Conference talks and live-coding sessions about debugging, persistence patterns, IDE workflows, and AI-augmented development.',
  },
  projects: {
    path: '/projects/',
    label: 'Projects',
    title: 'Things I’ve built',
    lede: 'A mix of web projects, small fun apps, games, mobile apps, and developer tools.',
    githubUrl: 'https://github.com/antonarhipov/',
  },
  music: {
    path: '/music/',
    label: 'Music',
    title: 'Electronic Synth Music',
    lede: 'Beyond code, I explore the world of analog sound — fully DAWless, no computer involved in the performance. My setup revolves around the Korg MS-20 mini paired with a Zoom MS-70CDR for lush effects, the Arturia DrumBrute Impact for raw analog beats, and the Minilogue XD for rich polyphonic textures. There’s something deeply satisfying about patching cables, tweaking knobs, and shaping raw waveforms into something alive — all happening in real time on hardware alone.',
  },
  art: {
    path: '/art/',
    label: 'Art',
    title: 'Geometry Art',
    lede: 'I create geometric art using nothing but a compass and paper. Each piece begins with a single circle, and from there, intricate patterns emerge — petal by petal, arc by arc. This meditative process of drawing is rooted in sacred geometry, where complex beauty arises from the simplest of tools. No rulers, no digital aids — just a compass, ink, and patience.',
  },
} as const;

export const nav = [sections.blog, sections.talks, sections.projects, sections.music, sections.art];

export const music = {
  videoId: '-U7FPtXec3Q',
  soundcloudProfile: 'https://soundcloud.com/anton-arhipov-tln',
  tracks: [
    { id: '1629371553', title: 'Robots Hang Out On Saturdays', url: 'https://soundcloud.com/anton-arhipov-tln/robots-hang-out-on-saturdays' },
    { id: '1648037184', title: 'Binary Dreamscape', url: 'https://soundcloud.com/anton-arhipov-tln/binary-dreamscape' },
    { id: '1652435223', title: 'RoboRythmic Jam', url: 'https://soundcloud.com/anton-arhipov-tln/roborythmic-jam' },
  ],
  gear: [
    'Korg MS-20 mini',
    'Minilogue XD module',
    'Korg Volca Nubass',
    'Arturia DrumBrute Impact',
    'Zoom MS-70CDR effects pedal',
    'Arturia Keystep Pro MIDI controller',
  ],
};

/** The SoundCloud player the current site embeds for a track. */
export const soundcloudEmbed = (trackId: string) =>
  `https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/soundcloud%253Atracks%253A${trackId}&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true`;

export const youtubeEmbed = (videoId: string) => `https://www.youtube-nocookie.com/embed/${videoId}`;

export const art = {
  instagramUrl: 'https://www.instagram.com/circlesbyanton/',
  instagramHandle: '@circlesbyanton',
  instagramPost: 'https://www.instagram.com/p/Cp2Qv9ttTFS/',
  videoId: 'ztyeviSZ0Ek',
  howItsMade: [
    'Every piece starts with a single point on paper. From that point, a compass draws the first circle. By placing the compass needle on the circumference and drawing new circles of the same radius, a grid of intersections begins to form — this is the foundation of all geometric patterns.',
    'These intersections serve as guides for constructing petals, stars, and elaborate mandalas. The beauty of compass geometry is that it requires no measurements — just consistent radii and a careful eye. The patterns that emerge are mathematically precise, yet each hand-drawn piece carries its own organic character.',
    'After the pencil construction is complete, the final design is inked and the guide lines are erased, revealing the clean geometric artwork beneath.',
  ],
  tools: ['Compass', 'Fine-tip ink pens', 'Pencil & eraser', 'Quality drawing paper'],
};

export type Post = CollectionEntry<'blog'>;
export type Talk = CollectionEntry<'talks'> & { event?: string; shortTitle: string; youtubeId?: string };
export type Project = CollectionEntry<'projects'>;

/** "Spec-Driven Development with AI Agents: From …" -> "Spec-Driven Development with AI Agents" */
export const shortTitle = (title: string) => title.split(/: | - /)[0];

const youtubeId = (url?: string) => {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return u.searchParams.get('v') ?? (u.hostname === 'youtu.be' ? u.pathname.slice(1) : undefined) ?? undefined;
  } catch {
    return undefined;
  }
};

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('blog'))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/**
 * Published talks in site order. `event` is the first "## Heading" of the talk's
 * body (for example "Voxxed Days Ticino 2026"), which is where the site records it.
 */
export async function getTalks(): Promise<Talk[]> {
  return (await getCollection('talks'))
    .filter((talk) => !talk.data.draft)
    .sort(compareTalks)
    .map((talk) => ({
      ...talk,
      event: talk.body?.match(/^##\s+(.+)$/m)?.[1]?.trim(),
      shortTitle: shortTitle(talk.data.title),
      youtubeId: youtubeId(talk.data.videoUrl),
    }));
}

/** All projects in site order. */
export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

/** Categories in first-appearance order, with their projects. */
export function groupProjects(projects: Project[]) {
  const names = [...new Set(projects.map((p) => p.data.category))];
  return names.map((name) => ({ name, projects: projects.filter((p) => p.data.category === name) }));
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

type Conference = { name: string; years: number[] };
const conferences = speakingHistory as Conference[];
const allYears = conferences.flatMap((c) => c.years);
const firstYear = Math.min(...allYears);
const lastYear = Math.max(...allYears);
const byYear = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => {
  const year = firstYear + i;
  return { year, count: allYears.filter((y) => y === year).length };
});

/** Conference appearances, derived from src/data/speaking-history.json. */
export const speaking = {
  conferences,
  appearances: allYears.length,
  conferenceCount: conferences.length,
  firstYear,
  lastYear,
  byYear,
  busiest: byYear.reduce((best, y) => (y.count > best.count ? y : best), byYear[0]),
};
