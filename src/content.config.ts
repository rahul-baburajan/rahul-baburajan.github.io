import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Files starting with an underscore are ignored, so `_example.md` files can
// live next to real content as templates.

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Set to true to load the KaTeX stylesheet on this post. */
    math: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      status: z.enum(['active', 'completed']),
      links: z
        .object({
          paper: z.url().optional(),
          code: z.url().optional(),
          demo: z.url().optional(),
        })
        .default({}),
      image: image().optional(),
      imageAlt: z.string().optional(),
      /** Lower numbers are listed first. */
      order: z.number().default(100),
    }),
});

const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '**/[^_]*.md' }),
  schema: z.object({
    date: z.coerce.date(),
    /** Short Markdown, rendered inline. */
    text: z.string(),
  }),
});

export const collections = { blog, projects, news };
