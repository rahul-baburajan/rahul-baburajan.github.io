// Copies the KaTeX stylesheet and fonts from node_modules into public/katex/
// so pages with `math: true` can load them self-hosted (see BaseLayout.astro).
import { cpSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export default function katexAssets() {
  return {
    name: 'katex-assets',
    hooks: {
      'astro:config:setup': ({ config, logger }) => {
        const require = createRequire(import.meta.url);
        const dist = join(dirname(require.resolve('katex/package.json')), 'dist');
        const out = join(fileURLToPath(config.publicDir), 'katex');
        mkdirSync(join(out, 'fonts'), { recursive: true });
        cpSync(join(dist, 'katex.min.css'), join(out, 'katex.min.css'));
        cpSync(join(dist, 'fonts'), join(out, 'fonts'), {
          recursive: true,
          filter: (src) => !/\.(woff|ttf)$/.test(src),
        });
        logger.debug(`copied KaTeX assets to ${out}`);
      },
    },
  };
}
