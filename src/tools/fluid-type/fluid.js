export const MAX_ITEMS = 10;
const round = (n, d = 4) => +n.toFixed(d) || 0;

/**
 * 화면 폭 minVw에서 min(px), maxVw에서 max(px)가 되는 clamp() 값.
 * 가운데 값에 rem을 섞어 브라우저 확대에도 반응합니다.
 */
export function clampValue({ min, max }, { minVw, maxVw, root }) {
  if (min === max) return `${round(min / root)}rem`;
  const slope = (max - min) / (maxVw - minVw);
  const base = round((min - slope * minVw) / root);
  const vw = round(slope * 100);
  const middle = `${base ? `${base}rem ${vw < 0 ? '-' : '+'} ` : vw < 0 ? '-' : ''}${Math.abs(vw)}vw`;
  return `clamp(${round(Math.min(min, max) / root)}rem, ${middle}, ${round(Math.max(min, max) / root)}rem)`;
}

/** 화면 폭이 vw일 때의 실제 크기(px) */
export function sizeAt({ min, max }, { minVw, maxVw }, vw) {
  const t = Math.min(1, Math.max(0, (vw - minVw) / (maxVw - minVw)));
  return round(min + (max - min) * t, 2);
}

/** CSS 변수 이름으로 쓸 수 있게 다듬고, 겹치면 번호를 붙입니다. */
export function varNames(items) {
  const used = new Set();
  return items.map((x, i) => {
    const base = x.name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || `size-${i + 1}`;
    let name = base;
    for (let n = 2; used.has(name); n += 1) name = `${base}-${n}`;
    used.add(name);
    return name;
  });
}

export function fluidVars(st) {
  const names = varNames(st.items);
  return `:root {\n${st.items.map((x, i) => `  --text-${names[i]}: ${clampValue(x, st)}; /* ${x.min}px ~ ${x.max}px */`).join('\n')}\n}`;
}

const TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'body', 'small', 'p']);
export function fluidRules(st) {
  const rules = varNames(st.items).map((n) => `${TAGS.has(n) ? n : `.text-${n}`} {\n  font-size: var(--text-${n});\n}`);
  return `${fluidVars(st)}\n\n${rules.join('\n\n')}`;
}
