# rahul-baburajan.github.io

Personal academic website of Rahul Baburajan, built with [Astro](https://astro.build) and deployed to
GitHub Pages at <https://rahul-baburajan.github.io>.

## Run locally

Requires Node.js 22.23 or newer.

```sh
npm install
npm run dev       # http://localhost:4321, with drafts visible
npm run build     # astro check + production build into dist/
npm run preview   # serve the production build
npm run format    # prettier
```

## Where things live

| What                       | Where                                                   |
| -------------------------- | ------------------------------------------------------- |
| Name, affiliation, socials | `src/consts.ts`                                         |
| Bio (About page)           | `src/pages/index.astro`                                 |
| Profile photo              | `src/assets/profile.jpg` (square, at least 400×400)     |
| Blog posts                 | `src/content/blog/*.md` or `*.mdx`                      |
| Projects                   | `src/content/projects/*.md`                             |
| News                       | `src/content/news/*.md`                                 |
| Publications               | `src/data/papers.bib`                                   |
| CV summary / PDF           | `src/partials/cv.md` / `public/cv.pdf`                  |
| Paper PDFs                 | `public/papers/` (referenced by the `pdf` BibTeX field) |
| Styles and colours         | `src/styles/global.css` (CSS custom properties at top)  |
| Interactive example        | `src/components/PoincareDisk.astro`                     |

Files whose names start with `_` inside `src/content/` are ignored, so `_template.md` and `_example.md` are
templates you can copy.

## Add a blog post

Create `src/content/blog/my-post.md` (the file name becomes the URL, `/blog/my-post/`):

```md
---
title: 'Post title'
description: 'One-sentence summary for lists, RSS and link previews.'
pubDate: 2027-01-15
updatedDate: 2027-02-01 # optional
tags: ['hyperbolic geometry']
draft: false # true = visible in `npm run dev` only
math: true # loads KaTeX CSS; write $inline$ and $$display$$ math
---

Text here.
```

- Use `.mdx` to embed components, e.g. `import PoincareDisk from '../../components/PoincareDisk.astro';` then
  `<PoincareDisk />`. See `src/content/blog/poincare-disk-demo.mdx` (a draft) for a working example.
- Code blocks are highlighted by Shiki with light and dark themes.
- A table of contents appears automatically on longer posts (three or more `##`/`###` headings).

## Add a paper

Append an entry to `src/data/papers.bib`. Standard BibTeX fields work as usual; these extra fields are
read by the site and removed from the "Copy BibTeX" output:

```bibtex
@inproceedings{baburajan2027key,
  title       = {Paper Title with $\mathbb{H}^n$ Math},
  author      = {Baburajan, Rahul and Leontidis, Georgios},
  booktitle   = {Proceedings of ...},
  year        = {2027},
  selected    = {true},          % also show on the home page
  pdf         = {paper.pdf},     % file in public/papers/, or a URL
  arxiv       = {2701.00000},
  code        = {https://github.com/rahul-baburajan/repo},
  venue_short = {CVPR},          % badge next to the entry
  abstract    = {Shown in a collapsible panel.}
}
```

Entries are grouped by year (newest first). "Rahul Baburajan" (or "R. Baburajan") is shown in bold;
the name is configured in `src/consts.ts`. Titles are shown as written (no automatic sentence case),
and `$...$` math is rendered with KaTeX.

## Add news

Create `src/content/news/2027-01-15-something.md`:

```md
---
date: 2027-01-15
text: 'Our paper on *X* was accepted at [Venue](https://example.org).'
---
```

The three most recent items appear on the home page; the section is hidden while there are none.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with
[`withastro/action`](https://github.com/withastro/action) and publishes with `actions/deploy-pages`.
It can also be run manually from the Actions tab.

One-time setup: in the repository, go to **Settings → Pages → Build and deployment → Source** and choose
**GitHub Actions**.

## License

Code is released under the MIT License (see `LICENSE`). Written content and images are © Rahul Baburajan.
