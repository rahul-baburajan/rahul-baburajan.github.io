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

const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '**/[^_]*.md' }),
  schema: z.object({
    date: z.coerce.date(),
    /** Short Markdown, rendered inline. */
    text: z.string(),
  }),
});

export const collections = { blog, news };
