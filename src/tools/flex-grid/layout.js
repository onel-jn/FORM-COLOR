export const MAX_ITEMS = 12;
export const newItem = () => ({ grow: 0, shrink: 1, basis: 0, self: 'auto', order: 0, col: 1, row: 1 });

export const OPTIONS = {
  direction: ['row', 'row-reverse', 'column', 'column-reverse'],
  justify: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
  align: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
  content: ['normal', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'stretch'],
  self: ['auto', 'stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
  gridAlign: ['stretch', 'start', 'center', 'end'],
};

export function containerRules(st) {
  if (st.mode === 'flex') {
    return {
      display: 'flex',
      ...(st.direction !== 'row' && { 'flex-direction': st.direction }),
      ...(st.wrap && { 'flex-wrap': 'wrap' }),
      ...(st.justify !== 'flex-start' && { 'justify-content': st.justify }),
      ...(st.align !== 'stretch' && { 'align-items': st.align }),
      ...(st.wrap && st.content !== 'normal' && { 'align-content': st.content }),
      ...(gapRule(st)),
    };
  }
  return {
    display: 'grid',
    'grid-template-columns': st.auto ? `repeat(auto-fit, minmax(min(${st.minCol}px, 100%), 1fr))` : `repeat(${st.columns}, minmax(0, 1fr))`,
    ...(st.rowHeight > 0 && { 'grid-auto-rows': `minmax(${st.rowHeight}px, auto)` }),
    ...(st.gridJustify !== 'stretch' && { 'justify-items': st.gridJustify }),
    ...(st.gridAlign !== 'stretch' && { 'align-items': st.gridAlign }),
    ...(gapRule(st)),
  };
}
const px = (n) => (n ? `${n}px` : '0');
function gapRule({ gapX, gapY }) {
  if (!gapX && !gapY) return {};
  return { gap: gapX === gapY ? px(gapX) : `${px(gapY)} ${px(gapX)}` };
}

export function itemRules(st, x) {
  const order = x.order !== 0 && { order: x.order };
  if (st.mode === 'flex') {
    const flex = x.grow !== 0 || x.shrink !== 1 || x.basis !== 0;
    return {
      ...(flex && { flex: `${x.grow} ${x.shrink} ${x.basis ? `${x.basis}px` : 'auto'}` }),
      ...(x.self !== 'auto' && { 'align-self': x.self }),
      ...order,
    };
  }
  // 고정 열보다 넓게 걸치면 의도하지 않은 열이 새로 생기므로 열 수까지만 허용합니다.
  const col = st.auto ? x.col : Math.min(x.col, st.columns);
  return { ...(col > 1 && { 'grid-column': `span ${col}` }), ...(x.row > 1 && { 'grid-row': `span ${x.row}` }), ...order };
}

const block = (sel, rules) => `${sel} {\n${Object.entries(rules).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;

export function layoutCss(st) {
  const items = st.items.map((x, i) => [i + 1, itemRules(st, x)]).filter(([, r]) => Object.keys(r).length);
  return [block('.container', containerRules(st)), ...items.map(([n, r]) => block(`.item:nth-child(${n})`, r))].join('\n\n');
}
export const layoutHtml = (st) =>
  `<div class="container">\n${st.items.map((_, i) => `  <div class="item">${i + 1}</div>`).join('\n')}\n</div>`;
