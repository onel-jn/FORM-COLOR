// 색상 계산 모음. 화면과 무관한 순수 함수만 둡니다.

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** '#abc', 'ABC', '#aabbcc' → '#AABBCC'. 올바르지 않으면 null */
export function normalizeHex(input) {
  const raw = String(input ?? '').trim().replace(/^#/, '');
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) return null;
  const full = raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw;
  return `#${full.toUpperCase()}`;
}

export function hexToRgb(hex) {
  const n = parseInt((normalizeHex(hex) ?? '#000000').slice(1), 16);
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

/** 반올림하지 않은 h(0–360), s·l(0–100) */
export function rgbToHsl({ r, g, b }) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const d = max - min;
  const l = (max + min) / 2;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === R) h = ((G - B) / d + 6) % 6;
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: h * 60, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }) {
  const S = clamp(s, 0, 100) / 100;
  const L = clamp(l, 0, 100) / 100;
  const H = (((h % 360) + 360) % 360) / 30;
  const a = S * Math.min(L, 1 - L);
  const f = (n) => {
    const k = (n + H) % 12;
    return (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };
  return { r: f(0), g: f(8), b: f(4) };
}

export const hexToHsl = (hex) => rgbToHsl(hexToRgb(hex));
export const hslToHex = (hsl) => rgbToHex(hslToRgb(hsl));

export function formatRgb(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(hex) {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${Math.round(h) % 360}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

/** opacity는 0–100 */
export function rgba(hex, opacity) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${+(clamp(opacity, 0, 100) / 100).toFixed(2)})`;
}

/** WCAG 2.x 상대 휘도 */
export function luminance(hex) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2.x 명도 대비 (1–21) */
export function contrastRatio(a, b) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** 4.499를 4.5로 올려 보여 주면 '통과'로 오해하므로 버림 처리합니다. */
export const formatRatio = (ratio) => (Math.floor(ratio * 100 + 1e-6) / 100).toFixed(2);

/** 배경 위에서 더 잘 읽히는 글자색 */
export const readableOn = (hex) =>
  contrastRatio(hex, '#FFFFFF') >= contrastRatio(hex, '#34332F') ? '#FFFFFF' : '#34332F';

/**
 * 색조와 채도는 유지하고 밝기만 바꿔, target 대비를 만족하는 가장 가까운 색을 찾습니다.
 * 불가능하면 null.
 */
export function suggestColor(hex, against, target) {
  const { h, s, l } = hexToHsl(hex);
  for (let d = 0; d <= 100; d += 0.5) {
    for (const next of [l - d, l + d]) {
      if (next < 0 || next > 100) continue;
      const candidate = hslToHex({ h, s, l: next });
      if (contrastRatio(candidate, against) >= target) return candidate;
    }
  }
  return ['#000000', '#FFFFFF'].find((c) => contrastRatio(c, against) >= target) ?? null;
}
