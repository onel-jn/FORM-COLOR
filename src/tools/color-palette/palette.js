import { clamp, hexToHsl, hslToHex } from '../../lib/color.js';
import { pick, randInt } from '../../lib/random.js';

export const SCHEMES = [
  { value: 'complementary', label: 'Complementary', hint: '색상환 반대편의 색을 더해 대비가 분명합니다.' },
  { value: 'analogous', label: 'Analogous', hint: '이웃한 색끼리 모아 차분하고 자연스럽습니다.' },
  { value: 'triadic', label: 'Triadic', hint: '색상환을 셋으로 나눠 활기 있고 균형이 잡힙니다.' },
  { value: 'split', label: 'Split Complementary', hint: '보색의 양옆 색을 써서 대비가 부드럽습니다.' },
  { value: 'mono', label: 'Monochromatic', hint: '한 색의 밝기만 바꿔 통일감이 가장 큽니다.' },
];

// [색조 회전(도), 채도 배율, 밝기 변화]. 첫 칸은 항상 메인 컬러입니다.
const RECIPES = {
  complementary: [[0, 1, 0], [0, 0.7, 24], [180, 1, 0], [180, 0.75, 20], [0, 0.9, -24]],
  analogous: [[0, 1, 0], [-30, 1, 4], [30, 1, 4], [-60, 0.85, 14], [60, 0.85, 14]],
  triadic: [[0, 1, 0], [120, 1, 0], [240, 1, 0], [120, 0.7, 22], [240, 0.7, 22]],
  split: [[0, 1, 0], [150, 1, 0], [210, 1, 0], [150, 0.7, 22], [0, 0.7, 24]],
  mono: [[0, 1, 0], [0, 0.95, -26], [0, 0.95, -13], [0, 0.85, 16], [0, 0.7, 30]],
};

/** 밝기가 끝에 몰려 같은 색이 되는 일을 막기 위해, 범위를 벗어나면 반대 방향으로 이동합니다. */
function shiftLight(l, d) {
  const next = l + d;
  return next > 95 || next < 6 ? clamp(l - d, 6, 95) : next;
}

export function buildPalette(base, scheme, vary = false) {
  const { h, s, l } = hexToHsl(base);
  return RECIPES[scheme].map(([dh, ks, dl], i) => {
    if (i === 0) return base;
    const j = vary ? [randInt(-9, 9), randInt(-14, 10), randInt(-9, 9)] : [0, 0, 0];
    return hslToHex({
      h: h + dh + (scheme === 'mono' ? 0 : j[0]),
      s: s === 0 ? 0 : clamp(s * ks + j[1], 4, 100),
      l: shiftLight(l, dl + j[2]),
    });
  });
}

/** 고정한 칸은 그대로 두고 나머지를 새 색으로 채웁니다. */
export const fillUnlocked = (colors, next) =>
  colors.map((c, i) => (c.locked ? c : { ...c, hex: next[i] }));

export const randomBase = () =>
  hslToHex({ h: randInt(0, 359), s: randInt(28, 78), l: pick([36, 42, 48, 54, 60]) });

export const paletteCss = (colors) =>
  `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`;
