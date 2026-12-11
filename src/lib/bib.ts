import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { initSync, parse, type Entry, type Name } from '@retorquere/bibtex-parser';
import katex from 'katex';
import { SITE } from '../consts';

/** Custom fields that control the website and are stripped from the "copy BibTeX" output. */
const SITE_FIELDS = new Set([
  'selected',
  'pdf',
  'code',
  'arxiv',
  'abstract',
  'venue_short',
  'website',
  'slides',
]);

export interface Author {
  name: string;
  isMe: boolean;
}

export interface Publication {
  key: string;
  /** True if the title, venue or abstract contains KaTeX-rendered math. */
  hasMath: boolean;
  type: string;
  /** Safe HTML (escaped, with KaTeX for math). */
  title: string;
  authors: Author[];
  year: string;
  venue: string;
  venueShort?: string;
  selected: boolean;
  abstract?: string;
  links: { label: string; href: string }[];
  bibtex: string;
}

let initialised = false;
function ensureInit() {
  if (initialised) return;
  // The package only exposes an ESM entry, so load its WASM binary by path (dev and build).
  const wasm = join(
    process.cwd(),
    'node_modules/@retorquere/bibtex-parser/dist/bibtex_parser_bg.wasm',
  );
  initSync({ module: readFileSync(wasm) });
  initialised = true;
}

// --- Math and HTML handling -------------------------------------------------
// `$...$` spans are swapped for letter-only placeholders before parsing (so the
// TeX converter leaves them alone) and rendered with KaTeX afterwards.
const MATH_RE = /(?<!\\)\$([^$]+?)(?<!\\)\$/g;
const PLACEHOLDER_RE = /XMATHX([a-z]+)X/g;
let mathSpans: string[] = [];

const toAlpha = (n: number) =>
  n.toString(26).replace(/./g, (d) => String.fromCharCode(97 + parseInt(d, 26)));
const fromAlpha = (s: string) =>
  parseInt(
    s.replace(/./g, (c) => (c.charCodeAt(0) - 97).toString(26)),
    26,
  );

function protectMath(source: string): string {
  mathSpans = [];
  return source.replace(
    MATH_RE,
    (_, tex: string) => `{XMATHX${toAlpha(mathSpans.push(tex) - 1)}X}`,
  );
}

function restoreMathSource(s: string): string {
  return s.replace(/\{?XMATHX([a-z]+)X\}?/g, (_, id: string) => `$${mathSpans[fromAlpha(id)]}$`);
}

/** Escape parser output, keeping only simple formatting tags, then render math. */
function toSafeHtml(s: string): { html: string; math: boolean } {
  const ALLOWED = /&lt;(\/?)(i|b|em|strong|sup|sub)&gt;/g;
  let math = false;
  const html = s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(ALLOWED, '<$1$2>')
    .replace(PLACEHOLDER_RE, (_, id: string) => {
      math = true;
      return katex.renderToString(mathSpans[fromAlpha(id)] ?? '', { throwOnError: false });
    });
  return { html, math };
}

function str(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (Array.isArray(value) && value.every((v) => typeof v === 'string'))
    return value.join(', ') || undefined;
  return undefined;
}

function normalise(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function formatName(n: Name): string {
  if (n.name) return n.name;
  return [n.firstName, n.prefix, n.lastName, n.suffix].filter(Boolean).join(' ');
}

function isMe(n: Name): boolean {
  const me = SITE.highlightAuthor;
  const last = normalise(n.lastName ?? n.name ?? '');
  const first = normalise(n.firstName ?? '');
  if (n.name) return normalise(n.name).includes(normalise(me.last));
  return last === normalise(me.last) && (first === '' || first.startsWith(normalise(me.first)[0]!));
}

function arxivUrl(id: string): string {
  return /^https?:\/\//.test(id) ? id : `https://arxiv.org/abs/${id.replace(/^arxiv:/i, '')}`;
}

/** Rebuild a tidy BibTeX entry from the original field text, without site-only fields. */
function cleanBibtex(entry: Entry): string {
  // Keep the field order of the source entry.
  const position = (k: string) => {
    const i = entry.input.search(new RegExp(`[,{\\s]${k}\\s*=`, 'i'));
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  const fields = Object.entries(entry.verbatim)
    .filter(([k]) => !SITE_FIELDS.has(k.toLowerCase()))
    .sort(([a], [b]) => position(a) - position(b))
    .map(([k, v]) => `  ${k} = {${restoreMathSource(v)}}`);
  return `@${entry.type}{${entry.key},\n${fields.join(',\n')}\n}`;
}

function toPublication(entry: Entry): Publication {
  const f = entry.fields as Record<string, unknown>;
  const names = (Array.isArray(f.author) ? f.author : []) as Name[];
  const links: Publication['links'] = [];
  const pdf = str(f.pdf);
  const arxiv = str(f.arxiv);
  const code = str(f.code);
  const doi = str(f.doi);
  const url = str(f.url);
  const website = str(f.website);
  const slides = str(f.slides);
  if (pdf)
    links.push({
      label: 'PDF',
      href: /^https?:\/\//.test(pdf) || pdf.startsWith('/') ? pdf : `/papers/${pdf}`,
    });
  if (arxiv) links.push({ label: 'arXiv', href: arxivUrl(arxiv) });
  if (code) links.push({ label: 'Code', href: code });
  if (doi) links.push({ label: 'DOI', href: `https://doi.org/${doi}` });
  if (website) links.push({ label: 'Website', href: website });
  if (slides) links.push({ label: 'Slides', href: slides });
  if (url && !links.some((l) => l.href === url)) links.push({ label: 'Link', href: url });

  const title = toSafeHtml(str(f.title) ?? '(untitled)');
  const venueText =
    str(f.journal) ??
    str(f.journaltitle) ??
    str(f.booktitle) ??
    str(f.publisher) ??
    str(f.school) ??
    str(f.institution);
  const venue = venueText ? toSafeHtml(venueText) : undefined;
  const abstractText = str(f.abstract);
  const abstract = abstractText ? toSafeHtml(abstractText) : undefined;

  return {
    key: entry.key,
    type: entry.type,
    hasMath: title.math || Boolean(venue?.math) || Boolean(abstract?.math),
    title: title.html,
    authors: names.map((n) => ({ name: formatName(n), isMe: isMe(n) })),
    year: str(f.year) ?? str(f.date)?.slice(0, 4) ?? 'Forthcoming',
    venue: venue?.html ?? '',
    venueShort: str(f.venue_short),
    selected: /^(true|yes|1)$/i.test(str(f.selected) ?? ''),
    abstract: abstract?.html,
    links,
    bibtex: cleanBibtex(entry),
  };
}

let cache: Publication[] | undefined;

/** All publications from src/data/papers.bib, newest year first (file order within a year). */
export function getPublications(): Publication[] {
  if (cache) return cache;
  ensureInit();
  const source = readFileSync(join(process.cwd(), 'src/data/papers.bib'), 'utf-8');
  // 'literal' keeps titles as written (no automatic sentence case).
  const library = parse(protectMath(source), {
    fieldMode: {
      title: 'literal',
      booktitle: 'literal',
      journal: 'literal',
      journaltitle: 'literal',
      abstract: 'literal',
    },
  });
  for (const err of library.errors) {
    // Unknown math macros are harmless; report anything else.
    if (!/unhandled macro/.test(err.error))
      console.warn(`[papers.bib] ${err.error}${err.input ? `: ${err.input}` : ''}`);
  }
  const pubs = library.entries.map(toPublication);
  cache = pubs
    .map((p, i) => ({ p, i }))
    .sort((a, b) => b.p.year.localeCompare(a.p.year) || a.i - b.i)
    .map(({ p }) => p);
  return cache;
}

export function groupByYear(pubs: Publication[]): [string, Publication[]][] {
  const groups = new Map<string, Publication[]>();
  for (const p of pubs) groups.set(p.year, [...(groups.get(p.year) ?? []), p]);
  return [...groups.entries()];
}
