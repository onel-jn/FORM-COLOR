import { hslToHex } from '../../lib/color.js';
import { pick, randInt } from '../../lib/random.js';

export const MIN_STOPS = 2;
export const MAX_STOPS = 5;

export function gradientValue({ type, angle, shape, x, y, stops }) {
  const list = [...stops].sort((a, b) => a.pos - b.pos).map((s) => `${s.color} ${s.pos}%`).join(', ');
  if (type === 'radial') return `radial-gradient(${shape} at ${x}% ${y}%, ${list})`;
  if (type === 'conic') return `conic-gradient(from ${angle}deg at ${x}% ${y}%, ${list})`;
  return `linear-gradient(${angle}deg, ${list})`;
}

/** 가장 넓은 빈 구간의 가운데에 새 컬러 스톱을 넣습니다. */
export function addStop(stops, mix) {
  if (stops.length >= MAX_STOPS) return stops;
  const sorted = [...stops].sort((a, b) => a.pos - b.pos);
  let at = 0;
  for (let i = 1; i < sorted.length - 1; i += 1) {
    if (sorted[i + 1].pos - sorted[i].pos > sorted[at + 1].pos - sorted[at].pos) at = i;
  }
  const [a, b] = [sorted[at], sorted[at + 1]];
  const next = { color: mix(a.color, b.color), pos: Math.round((a.pos + b.pos) / 2) };
  return [...sorted.slice(0, at + 1), next, ...sorted.slice(at + 1)];
}

export function randomGradient() {
  const count = randInt(2, 4);
  const h = randInt(0, 359);
  const step = pick([25, 40, 60, 150]);
  return {
    type: pick(['linear', 'linear', 'radial', 'conic']),
    angle: randInt(0, 23) * 15,
    x: pick([20, 50, 50, 80]),
    y: pick([20, 50, 50, 80]),
    stops: Array.from({ length: count }, (_, i) => ({
      color: hslToHex({ h: h + i * step, s: randInt(45, 80), l: randInt(35, 78) }),
      pos: Math.round((i / (count - 1)) * 100),
    })),
  };
}
