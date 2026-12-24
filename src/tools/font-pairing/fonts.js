// weights: Google Fonts에 실제로 있는 굵기만 적습니다. google이 없으면 시스템 폰트입니다.
const SANS = `system-ui, -apple-system, 'Segoe UI', sans-serif`;
const SERIF = `Georgia, 'Times New Roman', serif`;
const KR_SANS = `'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`;
const KR_SERIF = `AppleMyungjo, Batang, serif`;

export const FONTS = [
  { name: 'System Sans', stack: SANS, weights: [400, 700], group: '시스템' },
  { name: 'System Serif', stack: SERIF, weights: [400, 700], group: '시스템' },
  { name: 'Noto Sans KR', google: true, stack: KR_SANS, weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], group: '한글' },
  { name: 'Noto Serif KR', google: true, stack: KR_SERIF, weights: [200, 300, 400, 500, 600, 700, 900], group: '한글' },
  { name: 'IBM Plex Sans KR', google: true, stack: KR_SANS, weights: [100, 200, 300, 400, 500, 600, 700], group: '한글' },
  { name: 'Gowun Batang', google: true, stack: KR_SERIF, weights: [400, 700], group: '한글' },
  { name: 'Gowun Dodum', google: true, stack: KR_SANS, weights: [400], group: '한글' },
  { name: 'Nanum Myeongjo', google: true, stack: KR_SERIF, weights: [400, 700, 800], group: '한글' },
  { name: 'Black Han Sans', google: true, stack: KR_SANS, weights: [400], group: '한글' },
  { name: 'Playfair Display', google: true, stack: SERIF, weights: [400, 500, 600, 700, 800, 900], group: '영문 세리프' },
  { name: 'Lora', google: true, stack: SERIF, weights: [400, 500, 600, 700], group: '영문 세리프' },
  { name: 'Fraunces', google: true, stack: SERIF, weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], group: '영문 세리프' },
  { name: 'Libre Baskerville', google: true, stack: SERIF, weights: [400, 700], group: '영문 세리프' },
  { name: 'Inter', google: true, stack: SANS, weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], group: '영문 산세리프' },
  { name: 'DM Sans', google: true, stack: SANS, weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], group: '영문 산세리프' },
  { name: 'Work Sans', google: true, stack: SANS, weights: [100, 200, 300, 400, 500, 600, 700, 800, 900], group: '영문 산세리프' },
  { name: 'Space Grotesk', google: true, stack: SANS, weights: [300, 400, 500, 600, 700], group: '영문 산세리프' },
  { name: 'Archivo Black', google: true, stack: SANS, weights: [400], group: '영문 산세리프' },
];

export const getFont = (name) => FONTS.find((f) => f.name === name) ?? FONTS[0];
export const fontFamily = (name) => {
  const f = getFont(name);
  return f.google ? `'${f.name}', ${f.stack}` : f.stack;
};
export const nearestWeight = (name, weight) =>
  getFont(name).weights.reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) ? b : a));

export const PAIRINGS = [
  { name: '명조와 고딕', heading: 'Noto Serif KR', headingWeight: 600, body: 'Noto Sans KR', bodyWeight: 400 },
  { name: 'Playfair + Lora', heading: 'Playfair Display', headingWeight: 700, body: 'Lora', bodyWeight: 400 },
  { name: 'Fraunces + DM Sans', heading: 'Fraunces', headingWeight: 600, body: 'DM Sans', bodyWeight: 400 },
  { name: 'Grotesk + Inter', heading: 'Space Grotesk', headingWeight: 600, body: 'Inter', bodyWeight: 400 },
  { name: '고운바탕 + 고운돋움', heading: 'Gowun Batang', headingWeight: 700, body: 'Gowun Dodum', bodyWeight: 400 },
  { name: '검은고딕 + Plex', heading: 'Black Han Sans', headingWeight: 400, body: 'IBM Plex Sans KR', bodyWeight: 400 },
  { name: 'Archivo + Work Sans', heading: 'Archivo Black', headingWeight: 400, body: 'Work Sans', bodyWeight: 400 },
  { name: '시스템 폰트', heading: 'System Serif', headingWeight: 700, body: 'System Sans', bodyWeight: 400 },
];

/** 필요한 폰트와 굵기만 담은 Google Fonts 주소. 구글 폰트가 없으면 null */
export function googleUrl(uses) {
  const map = new Map();
  for (const { name, weight } of uses) {
    if (!getFont(name).google) continue;
    map.set(name, new Set([...(map.get(name) ?? []), weight]));
  }
  if (!map.size) return null;
  const q = [...map].map(([name, w]) => `family=${name.replace(/ /g, '+')}:wght@${[...w].sort((a, b) => a - b).join(';')}`);
  return `https://fonts.googleapis.com/css2?${q.join('&')}&display=swap`;
}

export const rules = (part) =>
  [
    ['font-family', fontFamily(part.font)], ['font-size', `${+(part.size / 16).toFixed(4)}rem`],
    ['font-weight', part.weight], ['line-height', part.line],
    ['letter-spacing', part.spacing === 0 ? 'normal' : `${part.spacing}em`],
  ].map(([k, v]) => `  ${k}: ${v};`).join('\n');

export const pairingCss = (heading, body) => `h1, h2, h3 {\n${rules(heading)}\n}\n\nbody {\n${rules(body)}\n}`;

export const linkHtml = (url) =>
  url
    ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="${url.replace(/&/g, '&amp;')}">`
    : '<!-- 시스템 폰트만 사용해 불러올 파일이 없습니다. -->';
