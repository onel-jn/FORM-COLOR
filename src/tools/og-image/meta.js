import { escapeHtml as esc } from '../../lib/html.js';

export const SIZES = [
  { value: '1200x630', label: '1200 × 630 (기본)', w: 1200, h: 630 },
  { value: '1200x600', label: '1200 × 600 (카카오톡 2:1)', w: 1200, h: 600 },
  { value: '1080x1080', label: '1080 × 1080 (정사각형)', w: 1080, h: 1080 },
];
export const getSize = (value) => SIZES.find((s) => s.value === value) ?? SIZES[0];

/** http(s) 전체 주소만 받습니다. 아니면 null */
export function parseUrl(text) {
  try {
    const url = new URL(text.trim());
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url : null;
  } catch {
    return null;
  }
}

export function metaTags({ title, description, siteName, url, imageUrl, size }) {
  const { w, h } = getSize(size);
  const t = title.replace(/\s+/g, ' ').trim() || '페이지 제목';
  const d = description.replace(/\s+/g, ' ').trim();
  const link = parseUrl(url)?.href;
  const image = parseUrl(imageUrl)?.href;
  const og = (name, value) => value && `<meta property="og:${name}" content="${esc(value)}">`;
  return [
    `<title>${esc(t)}</title>`,
    d && `<meta name="description" content="${esc(d)}">`,
    link && `<link rel="canonical" href="${esc(link)}">`,
    '',
    og('type', 'website'), og('site_name', siteName.trim()), og('title', t), og('description', d), og('url', link),
    image && [og('image', image), og('image:width', w), og('image:height', h), og('image:alt', t)].join('\n'),
    '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
  ].filter((x) => x || x === '').join('\n').replace(/\n{3,}/g, '\n\n');
}
