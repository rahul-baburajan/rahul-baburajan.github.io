// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import katexAssets from './integrations/katex-assets.mjs';

// https://astro.build/config
export default defineConfig({
  // Root user site: no `base`.
  site: 'https://rahul-baburajan.github.io',
  trailingSlash: 'ignore',
  integrations: [
    katexAssets(),
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404'),
    }),
  ],
  markdown: {
    // remark/rehype pipeline (inherited by MDX) so remark-math + rehype-katex can run.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      // Colours are switched by CSS variables in global.css.
      defaultColor: false,
      wrap: false,
    },
  },
});
