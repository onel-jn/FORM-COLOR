// 한 도구에서 만든 색을 다른 도구의 설정으로 바꿉니다.
// colors: HEX 목록, main: 그중 대표 색
import { buildPalette } from '../tools/color-palette/palette.js';
import { contrastRatio, hexToHsl, hslToHex, luminance, readableOn } from './color.js';

const byLight = (colors) => [...colors].sort((a, b) => luminance(a) - luminance(b));

/** 후보 중 배경과 가장 대비가 큰 색. 본문 기준(4.5:1)에 못 미치면 흰색이나 진한 색을 씁니다. */
function textOn(bg, colors) {
  const best = [...colors].sort((a, b) => contrastRatio(b, bg) - contrastRatio(a, bg))[0];
  return contrastRatio(best, bg) >= 4.5 ? best : readableOn(bg);
}

export function mostVivid(colors) {
  const vivid = (c) => {
    const { s, l } = hexToHsl(c);
    return s * (1 - Math.abs(l - 50) / 50);
  };
  return [...colors].sort((a, b) => vivid(b) - vivid(a))[0];
}

const HANDOFF = {
  'color-palette': (_, main) => ({
    scheme: 'complementary',
    colors: buildPalette(main, 'complementary').map((hex) => ({ hex, locked: false })),
  }),
  'gradient-studio': (colors) => {
    const list = byLight(colors).slice(0, 5);
    return { stops: list.map((color, i) => ({ color, pos: Math.round((i / (list.length - 1)) * 100) })) };
  },
  'button-generator': (_, main) => {
    const { h, s, l } = hexToHsl(main);
    const hoverBg = hslToHex({ h, s, l: l > 30 ? l - 9 : l + 10 });
    return { bg: main, color: readableOn(main), borderColor: main, hoverBg, hoverColor: readableOn(hoverBg), hoverBorder: hoverBg, shadowColor: main };
  },
  'contrast-checker': (colors) => {
    const list = byLight(colors);
    return { fg: list[0], bg: list[list.length - 1] };
  },
  'og-image': (colors, main) => {
    const bg = byLight(colors)[0];
    const accent = main === bg ? mostVivid(colors.filter((c) => c !== bg)) ?? main : main;
    return { bg, color: textOn(bg, colors), accent };
  },
  'faq-generator': (colors, main) => {
    const list = byLight(colors);
    const bg = list[list.length - 1];
    const { h, s, l } = hexToHsl(bg);
    return { bg, color: textOn(bg, colors), border: hslToHex({ h, s, l: Math.max(0, l - 10) }), accent: contrastRatio(main, bg) >= 3 ? main : textOn(bg, colors) };
  },
  'favicon-generator': (colors, main) => ({ bg: main, color: textOn(main, colors) }),
  'placeholder-image': (colors, main) => ({ bg: main, fg: textOn(main, colors) }),
};

export const HANDOFF_TARGETS = Object.keys(HANDOFF);
export const colorPatch = (toolId, colors, main = colors[0]) => HANDOFF[toolId](colors, main);
