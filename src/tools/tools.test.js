import { describe, expect, it } from 'vitest';
import { CATEGORIES, TOOLS, searchTools } from '../data/tools.js';
import { mergeSaved } from '../lib/storage.js';
import { buildPalette, fillUnlocked } from './color-palette/palette.js';
import { addStop, gradientValue } from './gradient-studio/gradient.js';
import { FONTS, PAIRINGS, googleUrl, nearestWeight } from './font-pairing/fonts.js';
import { shadowCss } from './box-shadow/shadow.js';
import { buildScale } from './type-scale/scale.js';
import { buttonHtml } from './button-generator/button.js';
import { convertUnit, radiusValue } from './border-radius/radius.js';
import { EFFECTS, keyframesCss } from './css-animation/animation.js';
import { buildSpacing, parseSteps } from './spacing-calculator/spacing.js';
import { placeholderSvg, toDataUri } from './placeholder-image/placeholder.js';

describe('도구 목록', () => {
  it('12개이고 카테고리가 모두 유효하다', () => {
    expect(TOOLS).toHaveLength(12);
    const ids = CATEGORIES.map((c) => c.id);
    for (const t of TOOLS) expect(t.categories.every((c) => ids.includes(c))).toBe(true);
  });
  it('한글과 영어로 검색된다', () => {
    expect(searchTools('그림자')[0].id).toBe('box-shadow');
    expect(searchTools('GRADIENT')[0].id).toBe('gradient-studio');
    expect(searchTools('없는도구')).toEqual([]);
  });
});

describe('팔레트', () => {
  it('보색은 180도 떨어져 있다', () => {
    expect(buildPalette('#FF0000', 'complementary')[2]).toBe('#00FFFF');
    expect(buildPalette('#FF0000', 'triadic').slice(0, 3)).toEqual(['#FF0000', '#00FF00', '#0000FF']);
  });
  it('밝기가 극단이어도 다섯 색이 서로 다르다', () => {
    for (const base of ['#0A0A0A', '#F5F5F5', '#FFF3E0', '#2B0000']) {
      expect(new Set(buildPalette(base, 'mono')).size).toBe(5);
    }
  });
  it('고정한 색은 바뀌지 않는다', () => {
    const out = fillUnlocked([{ hex: '#111111', locked: true }, { hex: '#222222', locked: false }], ['#AAAAAA', '#BBBBBB']);
    expect(out.map((c) => c.hex)).toEqual(['#111111', '#BBBBBB']);
  });
});

describe('그라데이션', () => {
  const stops = [{ color: '#FFFFFF', pos: 100 }, { color: '#000000', pos: 0 }];
  it('스톱을 위치 순서로 정렬한다', () => {
    expect(gradientValue({ type: 'linear', angle: 90, stops })).toBe('linear-gradient(90deg, #000000 0%, #FFFFFF 100%)');
  });
  it('다섯 개까지만 추가된다', () => {
    let s = stops;
    for (let i = 0; i < 6; i += 1) s = addStop(s, () => '#808080');
    expect(s).toHaveLength(5);
  });
});

describe('폰트', () => {
  it('프리셋이 실제 있는 폰트와 굵기만 쓴다', () => {
    for (const p of PAIRINGS) {
      expect(FONTS.find((f) => f.name === p.heading).weights).toContain(p.headingWeight);
      expect(FONTS.find((f) => f.name === p.body).weights).toContain(p.bodyWeight);
    }
    expect(nearestWeight('Lora', 900)).toBe(700);
  });
  it('시스템 폰트만 쓰면 외부 주소가 없다', () => {
    expect(googleUrl([{ name: 'System Sans', weight: 400 }])).toBeNull();
    expect(googleUrl([{ name: 'DM Sans', weight: 700 }, { name: 'DM Sans', weight: 400 }])).toContain('DM+Sans:wght@400;700&');
  });
});

it('그림자 레이어를 쉼표로 잇는다', () => {
  const l = { x: 0, y: 4, blur: 8, spread: 0, color: '#000000', opacity: 10, inset: false };
  expect(shadowCss([l])).toBe('box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.1);');
  expect(shadowCss([l, { ...l, inset: true }])).toContain(',\n  inset 0 4px');
});

it('타이포그래피 크기를 비율대로 계산한다', () => {
  const s = buildScale({ base: 16, ratio: 1.25, headingWeight: 600, bodyWeight: 400 });
  expect(s.map((x) => x.px)).toEqual([48.83, 39.06, 31.25, 25, 20, 16, 16, 12.8]);
  expect(s[0].rem).toBe(3.052);
});

it('버튼 문구의 HTML을 이스케이프한다', () => {
  expect(buttonHtml({ text: '<b>A&B' })).toContain('&lt;b&gt;A&amp;B');
});

it('border-radius를 짧게 쓰고 단위를 변환한다', () => {
  expect(radiusValue({ h: [8, 8, 8, 8], v: [0, 0, 0, 0], unit: 'px' })).toBe('8px');
  expect(radiusValue({ h: [100, 0, 100, 0], v: [0, 0, 0, 0], unit: '%' })).toBe('100% 0');
  expect(radiusValue({ h: [50, 50, 50, 50], v: [60, 60, 40, 40], unit: '%', elliptical: true })).toBe('50% / 60% 60% 40% 40%');
  expect(convertUnit([140], '%')).toEqual([50]);
});

it('모든 애니메이션 효과가 키프레임을 만든다', () => {
  for (const e of EFFECTS) {
    const css = keyframesCss({ effect: e.value, from: 'left', distance: 10, scaleFrom: 0.5, degrees: 90, height: 40 });
    expect(css).not.toMatch(/undefined|NaN/);
    expect(css.split('{').length).toBe(css.split('}').length);
  }
});

it('간격 배수를 검증하고 계산한다', () => {
  expect(parseSteps('4, 1 2,2').steps).toEqual([1, 2, 4]);
  for (const bad of ['', 'a, 1', '0', '-1', '1,2,3,4,5,6,7,8,9,10,11,12,13']) expect(parseSteps(bad).error).toBeTruthy();
  expect(buildSpacing({ base: 8, steps: [3], root: 16 })[0]).toMatchObject({ px: 24, rem: 1.5 });
});

it('SVG 문구를 이스케이프하고 data URI에 따옴표가 남지 않는다', () => {
  const svg = placeholderSvg({ width: 100, height: 50, bg: '#FFFFFF', fg: '#000000', text: '<"&\u0001', auto: true });
  expect(svg).toContain('&lt;&quot;&amp;</text>');
  expect(toDataUri(svg)).not.toMatch(/["'()]/);
});

it('저장값이 손상되면 기본값을 쓴다', () => {
  const d = { a: 1, list: [{ c: '#FFFFFF', n: 1 }] };
  expect(mergeSaved(d, { a: 'x', list: [{ c: 1 }], z: 9 })).toEqual(d);
  expect(mergeSaved(d, { a: 5, list: [] })).toEqual({ ...d, a: 5 });
  expect(mergeSaved(d, 'broken')).toEqual(d);
});
