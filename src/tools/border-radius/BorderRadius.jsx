import { ColorField, Group, Presets, Segmented, Slider, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { BOX, CORNERS, LIMIT, convertUnit, radiusValue, randomBlob } from './radius.js';
import s from './radius.module.css';

const all = (n) => [n, n, n, n];
const DEFAULTS = { h: [96, 24, 96, 24], v: all(24), unit: 'px', linked: false, elliptical: false, color: '#B59A7A' };
const isValid = (st) => st.h.length === 4 && st.v.length === 4 && Object.hasOwn(LIMIT, st.unit);
const PRESETS = [
  ['Soft', { h: all(12), unit: 'px', linked: true }],
  ['Circle', { h: all(50), unit: '%', linked: true }],
  ['Leaf', { h: [100, 0, 100, 0], unit: '%' }],
  ['Arch', { h: [140, 140, 0, 0], unit: 'px' }],
  ['Drop', { h: [50, 0, 50, 50], unit: '%' }],
  ['Bubble', { h: [24, 24, 24, 0], unit: 'px' }],
  ['Pebble', { h: [62, 38, 34, 66], v: [48, 62, 38, 52], unit: '%', elliptical: true }],
  ['Egg', { h: all(50), v: [60, 60, 40, 40], unit: '%', elliptical: true }],
].map(([name, p]) => {
  const value = { linked: false, elliptical: false, v: p.h, ...p };
  const small = p.unit === 'px' ? { ...value, h: convertUnit(value.h, '%'), v: convertUnit(value.v, '%'), unit: '%' } : value;
  return { name, value, thumb: { width: 36, height: 36, background: 'var(--accent)', borderRadius: radiusValue(small) } };
});

export default function BorderRadius() {
  const [st, set, reset, share] = useToolState('border-radius', DEFAULTS, isValid);
  const { h, v, unit, linked, elliptical } = st;
  const value = radiusValue(st);
  const setAt = (key, i, n) => set((p) => ({ [key]: p[key].map((x, j) => (j === i ? n : x)) }));

  return (
    <ToolLayout
      toolId="border-radius"
      share={share}
      pin
      onReset={reset}
      onRandom={() => set(randomBlob())}
      controls={
        <>
          <Group title="설정">
            <Segmented
              label="단위" value={unit}
              options={[{ value: 'px', label: 'PX' }, { value: '%', label: '%' }]}
              onChange={(u) => u !== unit && set((p) => ({ unit: u, h: convertUnit(p.h, u), v: convertUnit(p.v, u) }))}
            />
            <Toggle
              label="네 모서리 함께 조절" checked={linked}
              onChange={(on) => set((p) => (on ? { linked: true, h: all(p.h[0]), v: all(p.v[0]) } : { linked: false }))}
            />
            <Toggle
              label="비대칭 곡선" checked={elliptical} hint="모서리마다 가로와 세로 반지름을 따로 정합니다."
              onChange={(on) => set((p) => ({ elliptical: on, ...(on ? { v: [...p.h] } : {}) }))}
            />
          </Group>
          <Group title={elliptical ? '모서리 (가로 반지름)' : '모서리'}>
            {linked ? (
              <Slider label="전체" max={LIMIT[unit]} unit={unit} value={h[0]} onChange={(n) => set({ h: all(n) })} />
            ) : (
              CORNERS.map((name, i) => <Slider key={name} label={name} max={LIMIT[unit]} unit={unit} value={h[i]} onChange={(n) => setAt('h', i, n)} />)
            )}
          </Group>
          {elliptical && (
            <Group title="모서리 (세로 반지름)">
              {linked ? (
                <Slider label="전체 세로" max={LIMIT[unit]} unit={unit} value={v[0]} onChange={(n) => set({ v: all(n) })} />
              ) : (
                CORNERS.map((name, i) => <Slider key={name} label={`${name} 세로`} max={LIMIT[unit]} unit={unit} value={v[i]} onChange={(n) => setAt('v', i, n)} />)
              )}
            </Group>
          )}
          <Presets items={PRESETS} onSelect={(p) => set(p.value)} isActive={(p) => radiusValue(p.value) === value} />
          <Group title="미리보기">
            <ColorField label="도형 색" value={st.color} onChange={(color) => set({ color })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div className={s.box} style={{ '--box': `${BOX}px` }}>
            <div data-testid="result" style={{ background: st.color, borderRadius: value }} />
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: `border-radius: ${value};` }]}
    />
  );
}
