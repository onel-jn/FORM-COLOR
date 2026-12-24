import { useState } from 'react';
import { Palette, Shapes } from 'lucide-react';
import { useApp } from '../../hooks/AppContext.jsx';
import { pick } from '../../lib/random.js';
import Button from '../ui/Button.jsx';
import s from './home.module.css';

// 각 배열은 [진한 색, 중간 색, 포인트, 연한 색, 바탕]
const COLORS = [
  ['#34332F', '#8F6F4E', '#C98F5E', '#D9C7AC', '#EFE8DC'],
  ['#23395B', '#5B7C99', '#D98E73', '#C9D6DF', '#F0EDE6'],
  ['#2F4538', '#7C9070', '#D9A441', '#CBD5C0', '#F1EFE3'],
  ['#4A2C3D', '#9B5C6B', '#E0A08A', '#E3CDD0', '#F5EDEA'],
  ['#1F4E54', '#4F9A94', '#E8B65A', '#BFDCD6', '#F2EFE4'],
  ['#3B355A', '#7D76B5', '#EFA98D', '#D3D0E8', '#F1EEF3'],
];

const RADII = [
  '0', '50%', '100% 0 0 0', '0 100% 0 0', '0 0 100% 0', '0 0 0 100%',
  '100% 0', '0 100%', '50% 50% 0 0', '0 0 50% 50%', '50% 0 0 50%', '0 50% 50% 0',
];

// 칸마다 [모서리, 도형 색, 바탕 색, 채우기 방식]
const START = [
  ['100% 0 0 0', 0, 4, 'solid'], ['50%', 2, 3, 'solid'], ['0 100%', 1, 4, 'linear'], ['0 0 50% 50%', 3, 0, 'solid'],
  ['0 50% 50% 0', 1, 3, 'solid'], ['100% 0', 4, 1, 'solid'], ['0 0 100% 0', 2, 0, 'solid'], ['50%', 0, 4, 'conic'],
  ['50% 50% 0 0', 2, 4, 'linear'], ['0 0 0 100%', 3, 1, 'solid'], ['50%', 1, 3, 'radial'], ['100% 0 0 0', 0, 2, 'solid'],
];
const FILLS = ['solid', 'solid', 'solid', 'linear', 'radial', 'conic'];

const randomForm = () =>
  START.map(() => {
    const bg = pick([0, 1, 2, 3, 4, 4, 3]);
    return [pick(RADII), pick([0, 1, 2, 3, 4].filter((c) => c !== bg)), bg, pick(FILLS)];
  });

function shapeCss([radius, fg, , fill], colors) {
  const a = colors[fg];
  const b = colors[(fg + 1) % 4];
  const background = {
    solid: a,
    linear: `linear-gradient(135deg, ${a} 0%, ${b} 100%)`,
    radial: `radial-gradient(circle at 30% 30%, ${b} 0%, ${a} 70%)`,
    conic: `conic-gradient(from 90deg, ${a} 0%, ${b} 50%, ${a} 100%)`,
  }[fill];
  return { background, borderRadius: radius };
}

/** 이름 그대로 Form과 Color를 따로 바꿔 보는 견본 보드. 칸을 누르면 그 CSS를 복사합니다. */
export default function SpecimenBoard() {
  const { copy } = useApp();
  const [form, setForm] = useState(START);
  const [color, setColor] = useState(0);
  const colors = COLORS[color];

  return (
    <div className={s.board}>
      <div className={s.cells}>
        {form.map((cell, i) => {
          const css = shapeCss(cell, colors);
          return (
            <button
              key={i}
              type="button"
              aria-label={`${i + 1}번 도형 CSS 복사`}
              title="클릭하면 CSS를 복사합니다"
              style={{ background: colors[cell[2]] }}
              onClick={() => copy(`background: ${css.background};\nborder-radius: ${css.borderRadius};`, '도형 CSS')}
            >
              <i style={css} />
            </button>
          );
        })}
      </div>
      <div className={s.boardBar}>
        <Button icon={Shapes} onClick={() => setForm(randomForm())}>Form 바꾸기</Button>
        <Button icon={Palette} onClick={() => setColor((c) => (c + 1) % COLORS.length)}>Color 바꾸기</Button>
        <p>도형을 누르면 CSS가 복사됩니다.</p>
      </div>
    </div>
  );
}
