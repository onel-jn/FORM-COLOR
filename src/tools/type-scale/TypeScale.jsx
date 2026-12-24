import { Group, NumberField, Presets, Segmented, Select, Slider, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { RATIOS, buildScale, scaleRules, scaleVars } from './scale.js';
import s from './scale.module.css';

const DEFAULTS = { base: 16, ratio: 1.25, headingWeight: 600, bodyWeight: 400, text: '더 나은 디자인을 만드는 방법', unit: 'px' };
const isValid = (st) => st.base >= 10 && st.base <= 24 && st.ratio > 1 && st.ratio <= 2;
const PRESETS = [
  { name: '앱, 대시보드', base: 14, ratio: 1.2 }, { name: '일반 웹사이트', base: 16, ratio: 1.25 },
  { name: '블로그, 매거진', base: 18, ratio: 1.333 }, { name: '랜딩 페이지', base: 16, ratio: 1.5 },
];
const WEIGHTS = [300, 400, 500, 600, 700, 800].map((w) => ({ value: w, label: String(w) }));

export default function TypeScale() {
  const [st, set, reset, share] = useToolState('type-scale', DEFAULTS, isValid);
  const scale = buildScale(st);
  const known = RATIOS.some((r) => r.value === st.ratio);

  return (
    <ToolLayout
      toolId="type-scale"
      share={share}
      pin="scroll"
      onReset={reset}
      controls={
        <>
          <Group title="크기 체계">
            <Slider label="Base Font Size" min={10} max={24} step={0.5} value={st.base} onChange={(base) => set({ base })} hint="본문 글자 크기입니다. 웹에서는 16px가 일반적입니다." />
            <Select
              label="Scale Ratio" value={known ? st.ratio : 'custom'}
              options={[...RATIOS.map((r) => ({ value: r.value, label: `${r.label} (${r.value})` })), ...(known ? [] : [{ value: 'custom', label: '직접 입력' }])]}
              onChange={(v) => v !== 'custom' && set({ ratio: Number(v) })}
              hint="클수록 제목과 본문의 크기 차이가 커집니다."
            />
            <NumberField label="비율 직접 입력" min={1.01} max={2} step={0.001} value={st.ratio} onChange={(ratio) => set({ ratio })} />
          </Group>
          <Group title="굵기">
            <Select label="Heading" value={st.headingWeight} options={WEIGHTS} onChange={(w) => set({ headingWeight: Number(w) })} />
            <Select label="Body, Small" value={st.bodyWeight} options={WEIGHTS} onChange={(w) => set({ bodyWeight: Number(w) })} />
          </Group>
          <Presets items={PRESETS} isActive={(p) => p.base === st.base && p.ratio === st.ratio} onSelect={({ base, ratio }) => set({ base, ratio })} />
          <Group title="미리보기 문장">
            <TextField label="문장" value={st.text} maxLength={80} onChange={(text) => set({ text })} />
          </Group>
        </>
      }
      previewAction={
        <div className={s.unit}>
          <Segmented label="단위" hideLabel value={st.unit} onChange={(unit) => set({ unit })} options={[{ value: 'px', label: 'PX' }, { value: 'rem', label: 'REM' }]} />
        </div>
      }
      preview={
        <ul className={s.list}>
          {scale.map((x) => (
            <li key={x.id} data-testid="scale-row">
              <div className={s.meta}>
                <b>{x.name}</b>
                <span>{st.unit === 'px' ? `${x.px}px` : `${x.rem}rem`}</span>
              </div>
              <p style={{ fontSize: x.px, fontWeight: x.weight, lineHeight: x.line }}>{st.text || x.name}</p>
            </li>
          ))}
        </ul>
      }
      code={[{ label: 'CSS 변수', code: scaleVars(scale) }, { label: '전체 CSS', code: scaleRules(scale) }]}
    />
  );
}
