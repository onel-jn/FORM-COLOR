export const EFFECTS = [
  { value: 'fade-in', label: 'Fade In' }, { value: 'fade-out', label: 'Fade Out' }, { value: 'slide', label: 'Slide' },
  { value: 'scale', label: 'Scale' }, { value: 'rotate', label: 'Rotate' }, { value: 'bounce', label: 'Bounce' },
];
export const EASINGS = ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'cubic-bezier(0.2, 0.7, 0.2, 1)', 'cubic-bezier(0.34, 1.56, 0.64, 1)', 'steps(6, end)'];
export const DIRECTIONS = ['normal', 'reverse', 'alternate', 'alternate-reverse'];

/** 효과별 키프레임: [위치, 스타일] 목록 */
export function frames({ effect, from, distance, scaleFrom, degrees, height }) {
  switch (effect) {
    case 'fade-in':
      return [['from', { opacity: 0 }], ['to', { opacity: 1 }]];
    case 'fade-out':
      return [['from', { opacity: 1 }], ['to', { opacity: 0 }]];
    case 'slide': {
      const start = { left: [-distance, 0], right: [distance, 0], top: [0, -distance], bottom: [0, distance] }[from];
      const px = start.map((n) => (n === 0 ? '0' : `${n}px`)).join(', ');
      return [['from', { opacity: 0, transform: `translate(${px})` }], ['to', { opacity: 1, transform: 'translate(0, 0)' }]];
    }
    case 'scale':
      return [['from', { opacity: 0, transform: `scale(${scaleFrom})` }], ['to', { opacity: 1, transform: 'scale(1)' }]];
    case 'rotate':
      return [['from', { transform: 'rotate(0deg)' }], ['to', { transform: `rotate(${degrees}deg)` }]];
    default: {
      const y = (k) => ({ transform: `translateY(${k ? `-${Math.round(height * k)}px` : '0'})` });
      return [['0%, 20%, 53%, 80%, 100%', y(0)], ['40%', y(1)], ['70%', y(0.5)], ['90%', y(0.13)]];
    }
  }
}

export const keyframesCss = (st, name = st.effect) =>
  `@keyframes ${name} {\n${frames(st)
    .map(([at, r]) => `  ${at} {\n${Object.entries(r).map(([k, v]) => `    ${k}: ${v};`).join('\n')}\n  }`)
    .join('\n')}\n}`;

export const animationValue = (st, name = st.effect) =>
  `${name} ${st.duration}s ${st.easing} ${st.delay}s ${st.infinite ? 'infinite' : st.count} ${st.direction} both`;

export const animationCss = (st) =>
  `${keyframesCss(st)}\n\n.animated {\n  animation: ${animationValue(st)};\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .animated {\n    animation: none;\n  }\n}`;
