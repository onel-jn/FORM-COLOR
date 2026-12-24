import { describe, expect, it } from 'vitest';
import { CATEGORIES, TOOLS, searchTools } from '../data/tools.js';
import { GUIDES } from '../data/guides.js';
import { ROUTES, getPage } from '../data/seo.js';
import { faqHtml, faqJsonLd } from './faq-generator/faq.js';
import { wrap } from './og-image/draw.js';
import { metaTags } from './og-image/meta.js';
import { contrastRatio } from '../lib/color.js';
import { HANDOFF_TARGETS, colorPatch } from '../lib/colorHandoff.js';
import { decodeState, encodeState } from '../lib/share.js';
import { crc32, makeZip } from '../lib/zip.js';
import { cleanPath, faviconHtml, firstChars, makeIco, manifest } from './favicon-generator/favicon.js';
import { containerRules, itemRules, layoutCss, newItem } from './flex-grid/layout.js';
import { clampValue, fluidVars, sizeAt, varNames } from './fluid-type/fluid.js';
import { mergeSaved } from '../lib/storage.js';
import { buildPalette, fillUnlocked, paletteCss, paletteFrom, parseColors } from './color-palette/palette.js';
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
  it('18개이고 카테고리가 모두 유효하다', () => {
    expect(TOOLS).toHaveLength(18);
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
  it('붙여 넣은 글에서 HEX 색만 찾는다', () => {
    expect(parseColors('#b5764a, 4A89B5 / #abc')).toEqual(['#B5764A', '#4A89B5', '#AABBCC']);
    expect(parseColors('--color-1: #111111;\n--color-2: #222222;')).toEqual(['#111111', '#222222']);
    expect(parseColors('264653-2a9d8f-e9c46a')).toHaveLength(3);
    expect(parseColors('add #12 #12345 #11223344 색상')).toEqual([]);
  });
  it('직접 넣은 색은 고정하고 남은 칸을 채운다', () => {
    const out = paletteFrom(['#B5764A', '#123456'], 'complementary');
    expect(out).toHaveLength(5);
    expect(out.map((c) => c.locked)).toEqual([true, true, false, false, false]);
    expect(out[1].hex).toBe('#123456');
    expect(paletteCss(out, 'rgb')).toContain('--color-1: rgb(181, 118, 74);');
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

describe('SEO 도구', () => {
  const meta = { title: 'A "B" <c>', description: '설명', siteName: 'S&T', url: 'https://a.com/x', imageUrl: 'https://a.com/i.png', size: '1200x630' };
  it('메타 태그를 이스케이프하고 잘못된 주소는 뺀다', () => {
    const out = metaTags(meta);
    expect(out).toContain('content="A &quot;B&quot; &lt;c&gt;"');
    expect(out).toContain('og:image:width" content="1200"');
    const bad = metaTags({ ...meta, url: 'javascript:alert(1)', imageUrl: 'abc' });
    expect(bad).not.toMatch(/javascript|og:image|og:url|undefined|null/);
  });
  it('긴 단어도 폭에 맞게 줄을 나눈다', () => {
    const w = (t) => [...t].length;
    expect(wrap(w, '가나다 라마 바사아자차', 5)).toEqual(['가나다', '라마', '바사아자차']);
    expect(wrap(w, '가나다라마바사', 3)).toEqual(['가나다', '라마바', '사']);
  });
  it('FAQ 결과가 안전하고 JSON-LD가 올바르다', () => {
    const st = { heading: 'F', layout: 'accordion', openFirst: true, items: [{ q: '<b>?', a: '1</script>\n\n2' }, { q: '빈 답', a: ' ' }] };
    expect(faqHtml(st)).toContain('&lt;b&gt;?');
    expect(faqHtml(st)).not.toContain('빈 답');
    const json = faqJsonLd(st).replace(/^<script[^>]*>|<\/script>$/g, '');
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json).mainEntity).toHaveLength(1);
  });
  it('모든 도구에 사용법과 FAQ, 고유한 제목이 있다', () => {
    for (const t of TOOLS) {
      expect(GUIDES[t.id].steps.length).toBeGreaterThan(2);
      expect(GUIDES[t.id].faq.length).toBeGreaterThan(2);
    }
    expect(new Set(ROUTES.map((r) => getPage(r).title)).size).toBe(ROUTES.length);
  });
});

describe('공유 링크', () => {
  it('한글을 포함해 그대로 되돌린다', () => {
    const st = { text: '봄 🌸 <b>', n: -1.5, list: [{ c: '#FFFFFF', on: true }] };
    const hash = encodeState(st);
    expect(hash).toMatch(/^#s=[\w-]+$/);
    expect(decodeState(hash)).toEqual(st);
  });
  it('망가지거나 지나치게 큰 값은 받지 않는다', () => {
    for (const bad of ['', '#tools', '#s=', '#s=%%%', '#s=abc']) expect(decodeState(bad)).toBeNull();
    for (const bad of [[1], { n: 1e9 }, { t: 'x'.repeat(3000) }, { l: Array(30).fill(1) }, { n: null }]) expect(decodeState(encodeState(bad))).toBeNull();
  });
});

describe('색상 이어 쓰기', () => {
  const sets = [['#B5764A', '#D0B9A9', '#4A89B5', '#9AB7CB', '#5B3E29'], ['#777777', '#808080'], ['#FFFFFF', '#FFFFFF'], ['#000000', '#101010']];
  it('어떤 색을 넘겨도 올바른 HEX와 읽을 수 있는 글자색이 나온다', () => {
    for (const colors of sets) {
      for (const id of HANDOFF_TARGETS) expect(JSON.stringify(colorPatch(id, colors))).not.toMatch(/null|NaN|undefined/);
      const og = colorPatch('og-image', colors);
      const faq = colorPatch('faq-generator', colors);
      const ph = colorPatch('placeholder-image', colors);
      expect(contrastRatio(og.color, og.bg)).toBeGreaterThan(3);
      expect(contrastRatio(faq.color, faq.bg)).toBeGreaterThan(3);
      expect(contrastRatio(ph.fg, ph.bg)).toBeGreaterThan(2.9);
    }
  });
});

describe('Fluid Type', () => {
  const vp = { minVw: 360, maxVw: 1280, root: 16 };
  /** clamp() 문자열을 실제로 계산해 본다 */
  const evaluate = (css, vw) => {
    const m = css.match(/^clamp\(([\d.]+)rem, (?:(-?[\d.]+)rem ([+-]) )?(-?[\d.]+)vw, ([\d.]+)rem\)$/);
    const mid = Number(m[2] ?? 0) * 16 + (m[3] === '-' ? -1 : 1) * Number(m[4]) * (vw / 100);
    return Math.min(Number(m[5]) * 16, Math.max(Number(m[1]) * 16, mid));
  };
  it('두 끝과 중간에서 정한 크기가 나온다', () => {
    for (const x of [{ min: 36, max: 64 }, { min: 16, max: 18 }, { min: 40, max: 20 }, { min: 9, max: 32 }]) {
      const css = clampValue(x, vp);
      for (const vw of [320, 360, 700, 1000, 1280, 1920]) expect(evaluate(css, vw)).toBeCloseTo(sizeAt(x, vp, vw), 1);
    }
    expect(clampValue({ min: 16, max: 16 }, vp)).toBe('1rem');
  });
  it('이름을 안전하게 바꾸고 겹치지 않게 한다', () => {
    expect(varNames([{ name: 'H1' }, { name: 'h1' }, { name: '제목' }, { name: '}; evil {' }])).toEqual(['h1', 'h1-2', 'size-3', 'evil']);
    expect(fluidVars({ ...vp, items: [{ name: 'x', min: 10, max: 20 }] })).toContain('--text-x: clamp(');
  });
});

describe('Flexbox & Grid', () => {
  const st = { mode: 'grid', items: [{ ...newItem(), col: 5 }, newItem()], gapX: 8, gapY: 16, columns: 3, auto: false, minCol: 100, rowHeight: 0, gridJustify: 'stretch', gridAlign: 'stretch' };
  it('기본값은 빼고 필요한 속성만 쓴다', () => {
    expect(containerRules(st)).toEqual({ display: 'grid', 'grid-template-columns': 'repeat(3, minmax(0, 1fr))', gap: '16px 8px' });
    expect(layoutCss(st)).not.toContain('nth-child(2)');
  });
  it('열 수보다 넓게 걸치지 않는다', () => expect(itemRules(st, st.items[0])['grid-column']).toBe('span 3'));
});

describe('Favicon', () => {
  it('CRC와 ZIP 구조가 올바르다', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    const zip = makeZip([{ name: 'a.txt', data: new Uint8Array([1, 2]) }]);
    expect(Array.from(zip.slice(0, 4))).toEqual([0x50, 0x4b, 3, 4]);
  });
  it('ICO 머리말이 이미지 위치를 가리킨다', () => {
    const ico = makeIco([{ size: 16, data: new Uint8Array([7]) }, { size: 32, data: new Uint8Array([8, 9]) }]);
    const v = new DataView(ico.buffer);
    expect([v.getUint16(2, true), v.getUint16(4, true), ico[v.getUint32(18, true)], ico[v.getUint32(34, true)]]).toEqual([1, 2, 7, 8]);
  });
  it('경로와 글자를 다듬는다', () => {
    expect(['', '/', 'a', '/a/', 'a//b'].map(cleanPath)).toEqual(['/', '/', '/a/', '/a/', '/a/b/']);
    expect(firstChars(' 👨‍👩‍👧가나 ')).toBe('👨‍👩‍👧가');
    expect(faviconHtml({ path: '"><script>', bg: '#FFFFFF' })).not.toContain('<script');
    expect(JSON.parse(manifest({ siteName: '내 "사이트"', path: '/x', bg: '#FFFFFF' })).icons[0].src).toBe('/x/icon-192.png');
  });
});
