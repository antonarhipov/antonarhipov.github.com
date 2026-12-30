import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: "./src/content/blog" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    preview: image().optional(),
    previewAlt: z.string().default(''),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: "./src/content/projects" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    preview: image(),
    previewAlt: z.string(),
    cardPreview: z.object({
      image: image(),
      alt: z.string(),
    }).optional(),
    order: z.number().int().default(100),
    tags: z.array(z.string()).default([]),
    url: z.string().url().optional(),
    /** Where visitors can use the project right away. Shown first, with `url` (the source) next to it. */
    liveUrl: z.string().url().optional(),
    /** What `liveUrl` leads to: an app to use (the default) or the project's own website. Sets the button's wording. */
    liveKind: z.enum(['app', 'website']).default('app'),
    category: z.string().default('code'),
  }),
});

const talks = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: "./src/content/talks" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    preview: image(),
    previewAlt: z.string(),
    order: z.coerce.number().int().optional(),
    summary: z.string().optional(),
    slidesUrl: z.string().url().optional(),
    videoUrl: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects, talks };
