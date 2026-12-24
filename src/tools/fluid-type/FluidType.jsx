import { Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { Group, NumberField, Presets, Slider, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { MAX_ITEMS, fluidRules, fluidVars, sizeAt, varNames } from './fluid.js';
import s from './fluid.module.css';

const item = (name, min, max) => ({ name, min, max });
const DEFAULTS = {
  minVw: 360, maxVw: 1280, root: 16, width: 820, text: '화면에 맞춰 자라는 글자',
  items: [item('h1', 36, 64), item('h2', 28, 44), item('h3', 22, 30), item('body', 16, 18)],
};
const isValid = (st) => st.minVw >= 200 && st.maxVw <= 3000 && st.maxVw > st.minVw && st.root >= 8 && st.root <= 32 && st.items.length <= MAX_ITEMS;
const PRESETS = [
  { name: '일반 웹사이트', items: DEFAULTS.items },
  { name: '랜딩 페이지', items: [item('h1', 44, 96), item('h2', 32, 56), item('h3', 24, 34), item('body', 17, 20)] },
  { name: '블로그', items: [item('h1', 32, 48), item('h2', 26, 34), item('h3', 21, 25), item('body', 17, 19)] },
  { name: '앱, 대시보드', items: [item('h1', 24, 32), item('h2', 20, 24), item('h3', 17, 19), item('body', 14, 15)] },
];

export default function FluidType() {
  const [st, set, reset, share] = useToolState('fluid-type', DEFAULTS, isValid);
  const names = varNames(st.items);
  const update = (i, patch) => set((p) => ({ items: p.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const steep = st.items.map((x, i) => (x.max > x.min * 2.5 ? names[i] : null)).filter(Boolean);
  const shrinking = st.items.map((x, i) => (x.max < x.min ? names[i] : null)).filter(Boolean);

  return (
    <ToolLayout
      toolId="fluid-type"
      share={share}
      pin="scroll"
      onReset={reset}
      controls={
        <>
          <Group title="화면 폭 범위" hint="이 범위 안에서 글자가 커지고, 벗어나면 크기가 고정됩니다.">
            <div className={s.pair}>
              <NumberField label="가장 좁은 화면" unit="px" min={200} max={st.maxVw - 10} value={st.minVw} onChange={(minVw) => set({ minVw })} />
              <NumberField label="가장 넓은 화면" unit="px" min={st.minVw + 10} max={3000} value={st.maxVw} onChange={(maxVw) => set({ maxVw })} />
            </div>
            <NumberField label="루트 글자 크기 (1rem)" unit="px" min={8} max={32} value={st.root} onChange={(root) => set({ root })} />
          </Group>
          <Presets items={PRESETS} isActive={(p) => JSON.stringify(p.items) === JSON.stringify(st.items)} onSelect={({ items }) => set({ items })} />
          <Group
            title={`글자 크기 ${st.items.length}/${MAX_ITEMS}`}
            hint="좁은 화면과 넓은 화면에서의 크기를 px로 정하세요."
            action={<Button size="small" icon={Plus} disabled={st.items.length >= MAX_ITEMS} onClick={() => set((p) => ({ items: [...p.items, item(`text-${p.items.length + 1}`, 16, 20)] }))}>크기 추가</Button>}
          >
            {st.items.map((x, i) => (
              <div key={i} className={s.item} data-testid="fluid-item">
                <div className={s.name}>
                  <TextField label={`${i + 1}번 이름`} value={x.name} maxLength={24} onChange={(name) => update(i, { name })} hint={names[i] !== x.name.trim() ? `변수 이름: --text-${names[i]}` : undefined} />
                  <button type="button" aria-label={`${names[i]} 삭제`} title="삭제" disabled={st.items.length === 1} onClick={() => set((p) => ({ items: p.items.filter((_, j) => j !== i) }))}>
                    <Trash2 size={18} strokeWidth={1.75} />
                  </button>
                </div>
                <div className={s.pair}>
                  <NumberField label="좁은 화면" unit="px" min={8} max={300} step={0.5} value={x.min} onChange={(min) => update(i, { min })} />
                  <NumberField label="넓은 화면" unit="px" min={8} max={300} step={0.5} value={x.max} onChange={(max) => update(i, { max })} />
                </div>
              </div>
            ))}
          </Group>
          <Group title="미리보기 문장">
            <TextField label="문장" value={st.text} maxLength={80} onChange={(text) => set({ text })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div className={s.bar}>
            <Slider label="미리보기 화면 폭" min={280} max={1920} value={st.width} onChange={(width) => set({ width })} hint="막대를 움직여 화면 폭에 따라 글자가 어떻게 변하는지 보세요." />
          </div>
          <ul className={s.list}>
            {st.items.map((x, i) => (
              <li key={i} data-testid="fluid-row">
                <div className={s.meta}><b>{names[i]}</b><span>{sizeAt(x, st, st.width)}px</span></div>
                <p style={{ fontSize: sizeAt(x, st, st.width) }}>{st.text || names[i]}</p>
              </li>
            ))}
          </ul>
        </div>
      }
      code={[{ label: 'CSS 변수', code: fluidVars(st) }, { label: '전체 CSS', code: fluidRules(st) }]}
    >
      {(steep.length > 0 || shrinking.length > 0) && (
        <div className={s.warn} role="status">
          {steep.length > 0 && <p>{steep.join(', ')}: 넓은 화면 크기가 좁은 화면의 2.5배를 넘습니다. 브라우저를 확대해도 글자가 충분히 커지지 않을 수 있습니다.</p>}
          {shrinking.length > 0 && <p>{shrinking.join(', ')}: 화면이 넓어질수록 글자가 작아집니다. 의도한 것인지 확인하세요.</p>}
        </div>
      )}
    </ToolLayout>
  );
}
