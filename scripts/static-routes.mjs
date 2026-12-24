// 빌드 마지막 단계. 주소마다 본문, 메타 태그, 구조화 데이터가 담긴 HTML을 만들고
// sitemap.xml과 robots.txt를 씁니다. JavaScript를 실행하지 않는 수집기도 내용을 읽을 수 있습니다.
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');
const server = await import(pathToFileURL(join(ssrDir, 'entry-server.js')));
const { ROUTES, SITE_NAME, escapeHtml: esc, getPage, jsonForScript, pageSchema, pageUrl, render } = server;

const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}`.replace(/\/$/, '');
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (process.env.SITE_URL || (vercel ? `https://${vercel}` : 'https://onel-jn.github.io/FORM-COLOR')).replace(/\/$/, '');
const template = await readFile(join(dist, 'index.html'), 'utf8');

function head(page) {
  const image = existsSync(join(dist, 'og', `${page.image}.png`)) ? page.image : 'home';
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="site-url" content="${esc(site)}" />`,
  ];
  if (!page.path) return [...tags, '<meta name="robots" content="noindex" />'].join('\n    ');
  const url = pageUrl(site, page.path);
  return [
    ...tags,
    `<link rel="canonical" href="${esc(url)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    '<meta property="og:locale" content="ko_KR" />',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(`${site}/og/${image}.png`)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(page.title)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${jsonForScript(pageSchema(page, site))}</script>`,
  ].join('\n    ');
}

async function build(path) {
  const page = getPage(path);
  const body = await render(path, base);
  const html = template
    .replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, () => head(page))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  if (!html.includes('site-url') || !html.includes('id="root"><')) throw new Error(`HTML을 채우지 못했습니다: ${path}`);
  return html;
}

for (const path of ROUTES) {
  const file = join(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, await build(path));
}
await writeFile(join(dist, '404.html'), await build('/404'));

const urls = ROUTES.map((p) => `  <url><loc>${esc(pageUrl(site, p))}</loc></url>`).join('\n');
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
await rm(ssrDir, { recursive: true, force: true });
console.log(`${ROUTES.length + 1} pages written for ${site}`);
