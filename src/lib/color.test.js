import { describe, expect, it } from 'vitest';
import {
  contrastRatio, formatHsl, formatRatio, hexToHsl, hslToHex, normalizeHex, rgba, suggestColor,
} from './color.js';

describe('normalizeHex', () => {
  it('짧은 표기와 # 없는 표기를 받는다', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex(' #b59a7a ')).toBe('#B59A7A');
  });
  it('잘못된 값은 null', () => {
    for (const v of ['', '#12', '#12345', 'zzzzzz', '#1234567', null]) expect(normalizeHex(v)).toBeNull();
  });
});

describe('HSL 변환', () => {
  it('알려진 값과 일치한다', () => {
    expect(formatHsl('#FF0000')).toBe('hsl(0, 100%, 50%)');
    expect(formatHsl('#008080')).toBe('hsl(180, 100%, 25%)');
    expect(formatHsl('#808080')).toBe('hsl(0, 0%, 50%)');
  });
  it('왕복 변환해도 색이 바뀌지 않는다', () => {
    for (let n = 0; n < 0xffffff; n += 7919) {
      const hex = `#${n.toString(16).padStart(6, '0').toUpperCase()}`;
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
  });
});

describe('WCAG 대비', () => {
  it('기준값과 일치한다', () => {
    expect(formatRatio(contrastRatio('#000000', '#FFFFFF'))).toBe('21.00');
    expect(formatRatio(contrastRatio('#FFFFFF', '#FFFFFF'))).toBe('1.00');
    expect(formatRatio(contrastRatio('#767676', '#FFFFFF'))).toBe('4.54');
    expect(formatRatio(contrastRatio('#FF0000', '#FFFFFF'))).toBe('3.99');
  });
  it('#777777은 4.5에 못 미치며 올림하지 않는다', () => {
    const r = contrastRatio('#777777', '#FFFFFF');
    expect(r).toBeLessThan(4.5);
    expect(formatRatio(r)).toBe('4.47');
    expect(formatRatio(4.499)).toBe('4.49');
  });
  it('추천 색은 목표 대비를 만족한다', () => {
    for (const [fg, bg, t] of [['#B59A7A', '#FFFFFF', 4.5], ['#8C867C', '#F7F5F0', 7], ['#444444', '#34332F', 4.5]]) {
      expect(contrastRatio(suggestColor(fg, bg, t), bg)).toBeGreaterThanOrEqual(t);
    }
    expect(suggestColor('#777777', '#777777', 7)).toBeNull();
  });
});

it('rgba 투명도', () => {
  expect(rgba('#34332F', 12)).toBe('rgba(52, 51, 47, 0.12)');
});
