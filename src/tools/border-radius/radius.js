import { randInt } from '../../lib/random.js';

export const CORNERS = ['Top Left', 'Top Right', 'Bottom Right', 'Bottom Left'];
export const LIMIT = { px: 200, '%': 100 };
export const BOX = 280; // px ↔ % 변환 기준이 되는 미리보기 크기

/** CSS 단축 표기로 줄입니다: 10 10 10 10 → 10 */
export function shorten([a, b, c, d]) {
  if (a === b && b === c && c === d) return [a];
  if (a === c && b === d) return [a, b];
  if (b === d) return [a, b, c];
  return [a, b, c, d];
}

export function radiusValue({ h, v, unit, elliptical }) {
  const fmt = (list) => shorten(list).map((n) => (n === 0 ? '0' : `${n}${unit}`)).join(' ');
  const same = h.every((n, i) => n === v[i]);
  return elliptical && !same ? `${fmt(h)} / ${fmt(v)}` : fmt(h);
}

export function convertUnit(list, to) {
  return list.map((n) => (to === '%' ? Math.min(100, Math.round((n / BOX) * 100)) : Math.min(LIMIT.px, Math.round((n / 100) * BOX))));
}

/** 마주 보는 값의 합을 100%로 맞춰 매끄럽게 이어지는 형태를 만듭니다. */
export function randomBlob() {
  const [a, b, c, d] = Array.from({ length: 4 }, () => randInt(25, 75));
  return { h: [a, 100 - a, 100 - b, b], v: [c, d, 100 - d, 100 - c], unit: '%', elliptical: true, linked: false };
}
