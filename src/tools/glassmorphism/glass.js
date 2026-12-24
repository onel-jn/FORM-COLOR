import { rgba } from '../../lib/color.js';

export function glassRules(st) {
  return {
    background: rgba(st.color, st.opacity),
    '-webkit-backdrop-filter': `blur(${st.blur}px)`,
    'backdrop-filter': `blur(${st.blur}px)`,
    border: `${st.borderWidth}px solid ${rgba(st.borderColor, st.borderOpacity)}`,
    'border-radius': `${st.radius}px`,
    'box-shadow': st.shadow === 0 ? 'none' : `0 ${Math.round(st.shadow / 3)}px ${st.shadow}px ${rgba(st.shadowColor, st.shadowOpacity)}`,
  };
}

export const glassCss = (st) =>
  `.glass {\n${Object.entries(glassRules(st)).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;

// 바깥 이미지를 쓰지 않도록 배경 장면도 CSS로 그립니다.
export const SCENES = [
  { value: 'shapes', label: '도형', css: 'radial-gradient(circle at 24% 30%, #C98F5E 0 17%, transparent 17.3%), radial-gradient(circle at 76% 70%, #34332F 0 22%, transparent 22.3%), radial-gradient(circle at 68% 18%, #7F9A8C 0 9%, transparent 9.3%), #E9DDCB' },
  { value: 'sunset', label: '노을', css: 'radial-gradient(circle at 70% 30%, #FFE0A6 0 12%, transparent 12.4%), linear-gradient(170deg, #3A3560 0%, #A7506F 45%, #F29B6B 78%, #F9D3A0 100%)' },
  { value: 'stripes', label: '줄무늬', css: 'repeating-linear-gradient(115deg, #2F4538 0 46px, #7C9070 46px 92px, #E3DFC4 92px 138px)' },
  { value: 'mesh', label: '물결', css: 'radial-gradient(at 18% 22%, #7DB6C4 0, transparent 52%), radial-gradient(at 82% 14%, #E8B49C 0, transparent 48%), radial-gradient(at 70% 84%, #35506E 0, transparent 58%), #CFD9D6' },
];
