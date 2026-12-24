import { hexToHsl, hslToHex, readableOn, rgba } from '../../lib/color.js';
import { pick, randInt } from '../../lib/random.js';

const escapeHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const shadow = (st) => `0 ${st.shadowY}px ${st.shadowBlur}px ${rgba(st.shadowColor, st.shadowOpacity)}`;

/** 상태별 스타일. 미리보기와 생성 코드가 같은 값을 쓰도록 한 곳에서 만듭니다. */
export function buttonRules(st) {
  const base = {
    display: 'inline-block',
    padding: `${st.padY}px ${st.padX}px`,
    border: st.borderWidth ? `${st.borderWidth}px solid ${st.borderColor}` : 'none',
    'border-radius': `${st.radius}px`,
    'background-color': st.bg,
    color: st.color,
    'font-family': 'inherit',
    'font-size': `${st.fontSize}px`,
    'font-weight': st.fontWeight,
    'line-height': 1.4,
    ...(st.shadow ? { 'box-shadow': shadow(st) } : {}),
    cursor: 'pointer',
    transition: `all ${st.duration}ms ease`,
  };
  const hover = {
    'background-color': st.hoverBg,
    color: st.hoverColor,
    ...(st.borderWidth ? { 'border-color': st.hoverBorder } : {}),
    ...(st.hoverLift ? { transform: `translateY(-${st.hoverLift}px)` } : {}),
  };
  const focus = { outline: `3px solid ${rgba(st.bg, 45)}`, 'outline-offset': '2px' };
  const disabled = { opacity: +(st.disabledOpacity / 100).toFixed(2), cursor: 'not-allowed' };
  return { base, hover, focus, disabled };
}

const block = (sel, rules) => `${sel} {\n${Object.entries(rules).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;

export function buttonCss(st, cls = 'button') {
  const r = buttonRules(st);
  return [
    block(`.${cls}`, r.base), block(`.${cls}:hover:not(:disabled)`, r.hover),
    block(`.${cls}:focus-visible`, r.focus), block(`.${cls}:disabled`, r.disabled),
  ].join('\n\n');
}

export const buttonHtml = (st) => {
  const label = escapeHtml(st.text.trim() || 'Button');
  return `<button type="button" class="button">${label}</button>\n<button type="button" class="button" disabled>${label}</button>`;
};

export const toReact = (rules) =>
  Object.fromEntries(Object.entries(rules).map(([k, v]) => [k.replace(/-(\w)/g, (_, c) => c.toUpperCase()), v]));

export function randomButton() {
  const bg = hslToHex({ h: randInt(0, 359), s: randInt(25, 75), l: randInt(22, 82) });
  const { h, s, l } = hexToHsl(bg);
  const hoverBg = hslToHex({ h, s, l: l > 50 ? l - 10 : l + 8 });
  return {
    bg, color: readableOn(bg), hoverBg, hoverColor: readableOn(hoverBg), borderColor: bg, hoverBorder: hoverBg,
    radius: pick([0, 4, 8, 14, 60]), padX: randInt(20, 36), padY: randInt(10, 18), borderWidth: 0,
    shadow: Math.random() < 0.4, shadowColor: bg,
  };
}
