import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, slugifyTag } from '../lib/posts';
import { SITE } from '../consts';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((p) => !p.data.draft);
  return rss({
    title: `${SITE.name}: blog`,
    description:
      'Posts by Rahul Baburajan on representation learning, geometry and multimodal models.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: post.data.tags.map(slugifyTag),
    })),
    customData: '<language>en</language>',
  });
}
