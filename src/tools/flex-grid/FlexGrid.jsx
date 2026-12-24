import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { Group, Presets, Segmented, Select, Slider, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { toReact } from '../button-generator/button.js';
import { MAX_ITEMS, OPTIONS, containerRules, itemRules, layoutCss, layoutHtml, newItem } from './layout.js';
import s from './layout.module.css';

const items = (n, over = {}) => Array.from({ length: n }, (_, i) => ({ ...newItem(), ...over[i] }));
const DEFAULTS = {
  mode: 'flex', items: items(4), gapX: 12, gapY: 12, width: 100, height: 240,
  direction: 'row', wrap: true, justify: 'flex-start', align: 'stretch', content: 'normal',
  columns: 3, auto: false, minCol: 160, rowHeight: 88, gridJustify: 'stretch', gridAlign: 'stretch',
};
const isValid = (st) =>
  ['flex', 'grid'].includes(st.mode) && st.items.length <= MAX_ITEMS && st.columns >= 1 && st.columns <= 12 &&
  ['direction', 'justify', 'align', 'content', 'gridAlign'].every((k) => OPTIONS[k].includes(st[k])) &&
  OPTIONS.gridAlign.includes(st.gridJustify) && st.items.every((x) => OPTIONS.self.includes(x.self) && x.col >= 1 && x.row >= 1 && x.col <= 12 && x.row <= 6);

const PRESETS = [
  ['메뉴 바', { mode: 'flex', items: items(4, { 0: { grow: 1 } }), wrap: false, align: 'center' }],
  ['정가운데', { mode: 'flex', items: items(1), wrap: false, justify: 'center', align: 'center' }],
  ['사이드바 + 본문', { mode: 'flex', items: items(2, { 0: { basis: 200, shrink: 0 }, 1: { grow: 1 } }), wrap: false }],
  ['카드 3열', { mode: 'grid', items: items(6), columns: 3 }],
  ['자동 줄바꿈 카드', { mode: 'grid', items: items(6), auto: true, minCol: 180 }],
  ['벤토', { mode: 'grid', items: items(6, { 0: { col: 2, row: 2 }, 5: { col: 2 } }), columns: 4 }],
].map(([name, v]) => ({ name, value: { ...DEFAULTS, ...v } }));

const select = (list) => list.map((v) => ({ value: v, label: v }));

export default function FlexGrid() {
  const [st, set, reset, share] = useToolState('flex-grid', DEFAULTS, isValid);
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, st.items.length - 1);
  const active = st.items[index];
  const update = (patch) => set((p) => ({ items: p.items.map((x, i) => (i === index ? { ...x, ...patch } : x)) }));
  const flex = st.mode === 'flex';

  return (
    <ToolLayout
      toolId="flex-grid"
      share={share}
      pin
      extras={[[selected, setSelected]]}
      onReset={() => { reset(); setSelected(0); }}
      controls={
        <>
          <Group title="방식" hint={flex ? '한 줄로 늘어놓거나 가운데로 맞출 때 알맞습니다.' : '열과 행을 함께 맞추는 격자에 알맞습니다.'}>
            <Segmented label="방식" hideLabel value={st.mode} onChange={(mode) => set({ mode })} options={[{ value: 'flex', label: 'Flexbox' }, { value: 'grid', label: 'Grid' }]} />
          </Group>
          <Presets
            items={PRESETS}
            isActive={(p) => Object.entries(p.value).every(([k, v]) => ['width', 'height', 'gapX', 'gapY'].includes(k) || JSON.stringify(st[k]) === JSON.stringify(v))}
            onSelect={(p) => { set({ ...p.value, width: st.width, height: st.height }); setSelected(0); }}
          />
          <Group title="컨테이너">
            {flex ? (
              <>
                <Select label="flex-direction" value={st.direction} options={select(OPTIONS.direction)} onChange={(direction) => set({ direction })} hint="아이템이 놓이는 방향입니다." />
                <Toggle label="flex-wrap (줄바꿈)" checked={st.wrap} onChange={(wrap) => set({ wrap })} />
                <Select label="justify-content" value={st.justify} options={select(OPTIONS.justify)} onChange={(justify) => set({ justify })} hint={`${st.direction.startsWith('row') ? '가로' : '세로'} 방향의 정렬입니다.`} />
                <Select label="align-items" value={st.align} options={select(OPTIONS.align)} onChange={(align) => set({ align })} hint={`${st.direction.startsWith('row') ? '세로' : '가로'} 방향의 정렬입니다.`} />
                {st.wrap && <Select label="align-content" value={st.content} options={select(OPTIONS.content)} onChange={(content) => set({ content })} hint="여러 줄일 때 줄 사이를 나누는 방식입니다." />}
              </>
            ) : (
              <>
                <Toggle label="폭에 맞춰 열 수 자동 조절" checked={st.auto} onChange={(auto) => set({ auto })} hint="미디어 쿼리 없이 반응형 격자가 됩니다." />
                {st.auto
                  ? <Slider label="열의 최소 너비" min={60} max={400} value={st.minCol} onChange={(minCol) => set({ minCol })} />
                  : <Slider label="열 개수" min={1} max={12} unit="열" value={st.columns} onChange={(columns) => set({ columns })} />}
                <Slider label="행의 최소 높이" max={300} value={st.rowHeight} onChange={(rowHeight) => set({ rowHeight })} />
                <Select label="justify-items" value={st.gridJustify} options={select(OPTIONS.gridAlign)} onChange={(gridJustify) => set({ gridJustify })} hint="칸 안에서의 가로 정렬입니다." />
                <Select label="align-items" value={st.gridAlign} options={select(OPTIONS.gridAlign)} onChange={(gridAlign) => set({ gridAlign })} hint="칸 안에서의 세로 정렬입니다." />
              </>
            )}
            <Slider label="가로 간격" max={80} value={st.gapX} onChange={(gapX) => set({ gapX })} />
            <Slider label="세로 간격" max={80} value={st.gapY} onChange={(gapY) => set({ gapY })} />
          </Group>
          <Group
            title={`아이템 ${st.items.length}/${MAX_ITEMS}`}
            hint="미리보기에서 아이템을 눌러도 선택됩니다."
            action={
              <div className={s.count}>
                <Button size="small" icon={Minus} aria-label="아이템 빼기" disabled={st.items.length === 1} onClick={() => set((p) => ({ items: p.items.slice(0, -1) }))} />
                <Button size="small" icon={Plus} aria-label="아이템 추가" disabled={st.items.length >= MAX_ITEMS} onClick={() => set((p) => ({ items: [...p.items, newItem()] }))} />
              </div>
            }
          >
            <Select label="설정할 아이템" value={index} options={st.items.map((_, i) => ({ value: i, label: `아이템 ${i + 1}` }))} onChange={(v) => setSelected(Number(v))} />
            {flex ? (
              <>
                <Slider label="flex-grow" max={5} unit="" value={active.grow} onChange={(grow) => update({ grow })} hint="남는 공간을 차지하는 비율입니다." />
                <Slider label="flex-shrink" max={5} unit="" value={active.shrink} onChange={(shrink) => update({ shrink })} hint="공간이 모자랄 때 줄어드는 비율입니다." />
                <Slider label="flex-basis" max={600} step={10} value={active.basis} onChange={(basis) => update({ basis })} hint="기본 크기입니다. 0이면 내용에 맞춘 auto입니다." />
                <Select label="align-self" value={active.self} options={select(OPTIONS.self)} onChange={(self) => update({ self })} />
              </>
            ) : (
              <>
                <Slider label="차지할 열" min={1} max={st.auto ? 6 : Math.max(2, st.columns)} unit="칸" value={active.col} onChange={(col) => update({ col })} />
                <Slider label="차지할 행" min={1} max={6} unit="칸" value={active.row} onChange={(row) => update({ row })} />
              </>
            )}
            <Slider label="order" min={-5} max={5} unit="" value={active.order} onChange={(order) => update({ order })} hint="보이는 순서만 바뀝니다. 스크린 리더와 Tab 키는 HTML 순서를 따릅니다." />
          </Group>
          <Group title="미리보기 크기" hint="코드에는 들어가지 않습니다.">
            <Slider label="너비" min={25} unit="%" value={st.width} onChange={(width) => set({ width })} />
            <Slider label="최소 높이" min={80} max={600} value={st.height} onChange={(height) => set({ height })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div data-testid="result" className={s.box} style={{ ...toReact(containerRules(st)), width: `${st.width}%`, minHeight: st.height }}>
            {st.items.map((x, i) => (
              <button key={i} type="button" className={s.cell} data-mode={st.mode} aria-pressed={i === index} aria-label={`아이템 ${i + 1} 선택`} style={toReact(itemRules(st, x))} onClick={() => setSelected(i)}>
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: layoutCss(st) }, { label: 'HTML', code: layoutHtml(st) }]}
    />
  );
}
