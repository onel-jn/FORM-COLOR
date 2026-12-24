import { Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Segmented, Slider } from '../../components/ui/Fields.jsx';
import SendColors from '../../components/ui/SendColors.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { mostVivid } from '../../lib/colorHandoff.js';
import { hexToRgb, rgbToHex } from '../../lib/color.js';
import { MAX_STOPS, MIN_STOPS, addStop, gradientValue, randomGradient } from './gradient.js';
import s from './gradient.module.css';

const stop = (color, pos) => ({ color, pos });
const DEFAULTS = {
  type: 'linear', angle: 120, shape: 'circle', x: 50, y: 50, width: 100, height: 440,
  stops: [stop('#34332F', 0), stop('#B5764A', 50), stop('#F0D9B8', 100)],
};
const isValid = (st) =>
  st.stops.length >= MIN_STOPS && st.stops.length <= MAX_STOPS &&
  ['linear', 'radial', 'conic'].includes(st.type) && ['circle', 'ellipse'].includes(st.shape);
const PRESETS = [
  ['Dusk', { type: 'linear', angle: 160, stops: [stop('#2B2D52', 0), stop('#8E4A6B', 50), stop('#F2A66F', 100)] }],
  ['Linen', { type: 'linear', angle: 135, stops: [stop('#F7F5F0', 0), stop('#D8C6AC', 100)] }],
  ['Moss', { type: 'linear', angle: 45, stops: [stop('#22382E', 0), stop('#7F9A63', 60), stop('#E4E3B5', 100)] }],
  ['Glow', { type: 'radial', shape: 'circle', x: 50, y: 50, stops: [stop('#FFE3A8', 0), stop('#E88C5D', 45), stop('#5B2A3C', 100)] }],
  ['Lagoon', { type: 'radial', shape: 'ellipse', x: 20, y: 20, stops: [stop('#C5EBDD', 0), stop('#3C8F96', 55), stop('#183A52', 100)] }],
  ['Wheel', { type: 'conic', angle: 0, x: 50, y: 50, stops: [stop('#D96C4A', 0), stop('#E8C15A', 25), stop('#4F9A7C', 50), stop('#3F5E9A', 75), stop('#D96C4A', 100)] }],
].map(([name, value]) => ({ name, value, thumb: { background: gradientValue({ ...DEFAULTS, ...value }) } }));

const mix = (a, b) => {
  const [p, q] = [hexToRgb(a), hexToRgb(b)];
  return rgbToHex({ r: (p.r + q.r) / 2, g: (p.g + q.g) / 2, b: (p.b + q.b) / 2 });
};

export default function GradientStudio() {
  const [st, set, reset, share] = useToolState('gradient-studio', DEFAULTS, isValid);
  const value = gradientValue(st);
  const stopColors = st.stops.map((x) => x.color);
  const setStop = (i, patch) =>
    set((p) => ({ stops: p.stops.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  return (
    <ToolLayout
      toolId="gradient-studio"
      share={share}
      pin
      onReset={reset}
      onRandom={() => set(randomGradient())}
      controls={
        <>
          <Group title="종류와 방향">
            <Segmented
              label="종류" hideLabel value={st.type} onChange={(type) => set({ type })}
              options={[{ value: 'linear', label: 'Linear' }, { value: 'radial', label: 'Radial' }, { value: 'conic', label: 'Conic' }]}
            />
            {st.type !== 'radial' && (
              <Slider label={st.type === 'conic' ? '시작 각도' : '각도'} min={0} max={360} unit="°" value={st.angle} onChange={(angle) => set({ angle })}
                hint={st.type === 'linear' ? '0°는 아래에서 위로, 90°는 왼쪽에서 오른쪽으로 흐릅니다.' : undefined} />
            )}
            {st.type === 'radial' && (
              <Segmented label="모양" value={st.shape} onChange={(shape) => set({ shape })}
                options={[{ value: 'circle', label: 'Circle' }, { value: 'ellipse', label: 'Ellipse' }]} />
            )}
            {st.type !== 'linear' && (
              <>
                <Slider label="중심 X" unit="%" value={st.x} onChange={(x) => set({ x })} />
                <Slider label="중심 Y" unit="%" value={st.y} onChange={(y) => set({ y })} />
              </>
            )}
          </Group>
          <Group
            title={`컬러 스톱 ${st.stops.length}/${MAX_STOPS}`}
            action={
              <Button size="small" icon={Plus} disabled={st.stops.length >= MAX_STOPS} onClick={() => set((p) => ({ stops: addStop(p.stops, mix) }))}>
                색 추가
              </Button>
            }
          >
            {st.stops.map((x, i) => (
              <div key={i} className={s.stop} data-testid="stop">
                <ColorField label={`${i + 1}번 색`} hideLabel value={x.color} onChange={(color) => setStop(i, { color })}>
                  <button
                    type="button" className={s.remove} aria-label={`${i + 1}번 색 삭제`} title="삭제"
                    disabled={st.stops.length <= MIN_STOPS}
                    onClick={() => set((p) => ({ stops: p.stops.filter((_, j) => j !== i) }))}
                  >
                    <Trash2 size={18} strokeWidth={1.75} />
                  </button>
                </ColorField>
                <Slider label="위치" unit="%" value={x.pos} onChange={(pos) => setStop(i, { pos })} />
              </div>
            ))}
          </Group>
          <Presets items={PRESETS} onSelect={(p) => set(p.value)} isActive={(p) => gradientValue({ ...st, ...p.value }) === value} />
          <Group title="미리보기 크기" hint="배너나 버튼처럼 실제 쓸 비율로 맞춰 확인하세요. 코드에는 들어가지 않습니다.">
            <Slider label="너비" min={20} unit="%" value={st.width} onChange={(width) => set({ width })} />
            <Slider label="높이" min={60} max={600} value={st.height} onChange={(height) => set({ height })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div data-testid="result" style={{ background: value, width: `${st.width}%`, height: st.height }} />
        </div>
      }
      code={[{ label: 'CSS', code: `background: ${value};` }]}
    >
      <SendColors from="gradient-studio" colors={stopColors} main={mostVivid(stopColors)} />
    </ToolLayout>
  );
}
