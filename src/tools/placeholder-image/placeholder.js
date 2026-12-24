export const MAX_SIZE = 4000;

const escapeXml = (t) =>
  t.replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const labelText = ({ text, width, height }) => text.trim() || `${width} × ${height}`;

/** 문구가 이미지 안에 들어가도록 크기를 정합니다. 한글처럼 넓은 글자는 더 넓게 계산합니다. */
export function autoFontSize({ width, height, ...rest }) {
  const units = [...labelText({ width, height, ...rest })].reduce((sum, c) => sum + (c.codePointAt(0) > 0x2e7f ? 1 : 0.6), 0);
  return Math.max(6, Math.round(Math.min(height * 0.3, width * 0.14, (width * 0.84) / units)));
}

export const fontSizeOf = (st) => (st.auto ? autoFontSize(st) : st.fontSize);

export function placeholderSvg(st) {
  const { width: w, height: h, bg, fg } = st;
  const label = escapeXml(labelText(st));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">`,
    `  <rect width="100%" height="100%" fill="${bg}"/>`,
    `  <text x="50%" y="50%" dy="0.35em" text-anchor="middle" fill="${fg}" font-family="system-ui, sans-serif" font-size="${fontSizeOf(st)}" font-weight="600">${label}</text>`,
    '</svg>',
  ].join('\n');
}

export const toDataUri = (svg) =>
  `data:image/svg+xml,${encodeURIComponent(svg.replace(/\n\s*/g, '')).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}`;

export const imgHtml = (st, svg) =>
  `<img src="${toDataUri(svg)}" width="${st.width}" height="${st.height}" alt="${escapeXml(labelText(st))}">`;
