import { useState } from 'react';
import { Group, NumberField, Presets, Segmented, Select, Slider, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { SYSTEMS, buildSpacing, layoutCss, parseSteps, spacingVars, toPx, toRem } from './spacing.js';
import s from './spacing.module.css';

const DEFAULTS = { base: 8, steps: SYSTEMS[1].steps, root: 16, unit: 'rem', padY: 4, padX: 4, margin: 6, gap: 3, convert: 24 };
const isValid = (st) =>
  !parseSteps(st.steps.join()).error && st.base > 0 && st.root > 0 &&
  [st.padY, st.padX, st.margin, st.gap].every((n) => Number.isInteger(n) && n > 0);
const USES = [
  ['padY', 'Padding 세로', '카드 안쪽 위아래 여백'], ['padX', 'Padding 가로', '카드 안쪽 좌우 여백'],
  ['gap', 'Gap', '카드와 카드 사이 간격'], ['margin', 'Margin', '카드 묶음의 바깥 위아래 여백'],
];

export default function SpacingCalculator() {
  const [st, set, reset, share] = useToolState('spacing-calculator', DEFAULTS, isValid);
  const [draft, setDraft] = useState(null);
  const parsed = draft === null ? {} : parseSteps(draft);
  const list = buildSpacing(st);
  const use = Object.fromEntries(USES.map(([k]) => [k, Math.min(st[k], list.length)]));
  const at = (k) => list[use[k] - 1];
  const show = (x) => (st.unit === 'px' ? `${x.px}px` : `${x.rem}rem`);
  const options = list.map((x) => ({ value: x.id, label: `space-${x.id} (${x.px}px, ${x.rem}rem)` }));
  const largest = list[list.length - 1].px;

  return (
    <ToolLayout
      toolId="spacing-calculator"
      share={share}
      onReset={() => { reset(); setDraft(null); }}
      controls={
        <>
          <Presets
            title="간격 시스템" items={SYSTEMS}
            isActive={(p) => p.base === st.base && p.steps.join() === st.steps.join()}
            onSelect={({ base, steps }) => { set({ base, steps }); setDraft(null); }}
          />
          <Group title="커스텀 간격">
            <Slider label="기준 단위" min={1} max={16} value={st.base} onChange={(base) => set({ base })} hint="모든 간격이 이 값의 배수가 됩니다." />
            <TextField
              label="배수" value={draft ?? st.steps.join(', ')} error={parsed.error}
              hint="쉼표로 구분하세요. 예: 기준 8px에 배수 3이면 24px"
              onChange={(text) => {
                setDraft(text);
                const next = parseSteps(text);
                if (next.steps) set({ steps: next.steps });
              }}
              onBlur={() => setDraft(null)}
            />
            <NumberField label="루트 글자 크기 (1rem)" unit="px" min={8} max={32} value={st.root} onChange={(root) => set({ root })} hint="보통 16px입니다. html의 font-size를 바꿨다면 그 값을 넣으세요." />
          </Group>
          <Group title="Padding, Margin, Gap 계산" hint="용도마다 단계를 고르면 레이아웃과 CSS에 바로 적용됩니다.">
            {USES.map(([k, label, hint]) => <Select key={k} label={label} hint={hint} value={use[k]} options={options} onChange={(v) => set({ [k]: Number(v) })} />)}
          </Group>
          <Group title="PX ↔ REM 변환">
            <div className={s.convert}>
              <NumberField label="PX" unit="px" min={0} max={9999} step={0.001} value={st.convert} onChange={(convert) => set({ convert })} />
              <span aria-hidden="true">=</span>
              <NumberField label="REM" unit="rem" min={0} max={999} step={0.0001} value={toRem(st.convert, st.root)} onChange={(rem) => set({ convert: toPx(rem, st.root) })} />
            </div>
          </Group>
        </>
      }
      previewAction={
        <div className={s.unit}>
          <Segmented label="단위" hideLabel value={st.unit} onChange={(unit) => set({ unit })} options={[{ value: 'px', label: 'PX' }, { value: 'rem', label: 'REM' }]} />
        </div>
      }
      preview={
        <div className={s.stage}>
          <ul className={s.scale}>
            {list.map((x) => (
              <li key={x.id} data-testid="space-row">
                <span>space-{x.id}</span>
                <span className={s.num}>{show(x)}</span>
                <span className={s.track}><i style={{ width: largest > 320 ? `${(x.px / largest) * 100}%` : x.px }} /></span>
              </li>
            ))}
          </ul>
          <div className={s.layout}>
            <h3>레이아웃 미리보기</h3>
            <div className={s.section} data-testid="layout" style={{ paddingBlock: at('margin').px }}>
              <div className={s.cards} style={{ gap: at('gap').px }}>
                {[1, 2, 3].map((n) => (
                  <div key={n} className={s.card} style={{ padding: `${at('padY').px}px ${at('padX').px}px` }}><i /></div>
                ))}
              </div>
            </div>
            <ul className={s.legend}>
              <li data-kind="margin">Margin {show(at('margin'))}</li>
              <li data-kind="gap">Gap {show(at('gap'))}</li>
              <li data-kind="padding">Padding {show(at('padY'))} {show(at('padX'))}</li>
            </ul>
          </div>
        </div>
      }
      code={[
        { label: 'CSS 변수', code: spacingVars(list, st.unit) },
        { label: '전체 CSS', code: `${spacingVars(list, st.unit)}\n\n${layoutCss(use)}` },
      ]}
    />
  );
}
