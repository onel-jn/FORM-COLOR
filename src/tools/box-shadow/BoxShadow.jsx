import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Slider, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { MAX_LAYERS, layerCss, randomLayers, shadowCss, shadowValue } from './shadow.js';
import s from './shadow.module.css';

const layer = (x, y, blur, spread, opacity, color = '#34332F', inset = false) => ({ x, y, blur, spread, color, opacity, inset });
const DEFAULTS = {
  layers: [layer(0, 24, 48, -12, 24, '#7F6343'), layer(0, 4, 8, 0, 10, '#7F6343')],
  background: '#F1EBE2', card: '#FFFFFF', radius: 12,
};
const isValid = (st) => st.layers.length <= MAX_LAYERS;
const PRESETS = [
  ['Subtle', [layer(0, 1, 3, 0, 14)]],
  ['Lifted', [layer(0, 10, 24, -6, 20), layer(0, 2, 4, 0, 8)]],
  ['Float', [layer(0, 36, 56, -20, 34), layer(0, 8, 16, -6, 12)]],
  ['Hard', [layer(8, 8, 0, 0, 100)]],
  ['Outline', [layer(0, 0, 0, 2, 100)]],
  ['Pressed', [layer(0, 3, 8, 0, 26, '#34332F', true)]],
].map(([name, layers]) => ({
  name, layers,
  thumb: { width: 38, height: 26, borderRadius: 3, background: '#fff', boxShadow: shadowValue(layers.map((l) => ({ ...l, x: l.x / 2.5, y: l.y / 2.5, blur: l.blur / 2.5, spread: l.spread / 2.5 }))) },
}));

export default function BoxShadow() {
  const [st, set, reset, share] = useToolState('box-shadow', DEFAULTS, isValid);
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, st.layers.length - 1);
  const active = st.layers[index];
  const update = (patch) => set((p) => ({ layers: p.layers.map((l, i) => (i === index ? { ...l, ...patch } : l)) }));

  return (
    <ToolLayout
      toolId="box-shadow"
      share={share}
      pin
      extras={[[selected, setSelected]]}
      onReset={() => { reset(); setSelected(0); }}
      onRandom={() => set({ layers: randomLayers(active.color) })}
      controls={
        <>
          <Group
            title={`레이어 ${st.layers.length}/${MAX_LAYERS}`}
            hint="위에 있는 레이어가 앞에 그려집니다. 선택한 레이어를 아래에서 조절하세요."
            action={
              <Button
                size="small" icon={Plus} disabled={st.layers.length >= MAX_LAYERS}
                onClick={() => {
                  setSelected(st.layers.length);
                  set((p) => ({ layers: [...p.layers, layer(0, 8, 16, 0, 15, active.color)] }));
                }}
              >
                레이어 추가
              </Button>
            }
          >
            <ul className={s.layers}>
              {st.layers.map((l, i) => (
                <li key={i} data-active={i === index}>
                  <button type="button" aria-pressed={i === index} onClick={() => setSelected(i)}>
                    <i style={{ background: l.color }} aria-hidden="true" />
                    <span><b>레이어 {i + 1}</b><small>{layerCss(l).replace(/ rgba.*/, '')}</small></span>
                  </button>
                  <button
                    type="button" className={s.remove} aria-label={`레이어 ${i + 1} 삭제`} title="삭제" disabled={st.layers.length === 1}
                    onClick={() => {
                      set((p) => ({ layers: p.layers.filter((_, j) => j !== i) }));
                      if (i < index) setSelected(index - 1);
                    }}
                  >
                    <Trash2 size={17} strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>
          </Group>
          <Group title={`레이어 ${index + 1} 설정`}>
            <Slider label="X Offset" min={-100} value={active.x} onChange={(x) => update({ x })} hint="양수면 오른쪽, 음수면 왼쪽으로 움직입니다." />
            <Slider label="Y Offset" min={-100} value={active.y} onChange={(y) => update({ y })} />
            <Slider label="Blur" max={150} value={active.blur} onChange={(blur) => update({ blur })} hint="클수록 가장자리가 부드럽게 퍼집니다." />
            <Slider label="Spread" min={-60} max={60} value={active.spread} onChange={(spread) => update({ spread })} hint="그림자 자체의 크기를 키우거나 줄입니다." />
            <ColorField label="Shadow Color" value={active.color} onChange={(color) => update({ color })} />
            <Slider label="Opacity" unit="%" value={active.opacity} onChange={(opacity) => update({ opacity })} />
            <Toggle label="Inset (안쪽 그림자)" checked={active.inset} onChange={(inset) => update({ inset })} />
          </Group>
          <Presets items={PRESETS} isActive={(p) => shadowValue(p.layers) === shadowValue(st.layers)} onSelect={(p) => { set({ layers: p.layers }); setSelected(0); }} />
          <Group title="미리보기 카드">
            <ColorField label="배경색" value={st.background} onChange={(background) => set({ background })} />
            <ColorField label="카드 색" value={st.card} onChange={(card) => set({ card })} />
            <Slider label="모서리" max={80} value={st.radius} onChange={(radius) => set({ radius })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage} style={{ background: st.background }}>
          <div data-testid="result" className={s.card} style={{ background: st.card, borderRadius: st.radius, boxShadow: shadowValue(st.layers) }} />
        </div>
      }
      code={[{ label: 'CSS', code: shadowCss(st.layers) }]}
    />
  );
}
