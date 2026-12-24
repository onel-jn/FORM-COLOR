import { Segmented, Group, Presets, Select, Slider, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { pick } from '../../lib/random.js';
import { FONTS, PAIRINGS, fontFamily, getFont, googleUrl, linkHtml, nearestWeight, pairingCss } from './fonts.js';
import { useGoogleFonts } from './useGoogleFonts.js';
import s from './fonts.module.css';

const DEFAULTS = {
  heading: { font: 'Noto Serif KR', size: 44, weight: 600, line: 1.3, spacing: -0.02 },
  body: { font: 'Noto Sans KR', size: 17, weight: 400, line: 1.75, spacing: 0 },
  title: '좋은 디자인은 조용히 말을 겁니다',
  text: '글자는 내용을 담는 그릇입니다. 제목은 시선을 붙잡고, 본문은 그 시선을 끝까지 데려갑니다. Good typography gives every word the space it needs to be read.',
  view: 'single',
  compare: 'Fraunces + DM Sans',
};

const GROUPS = [...new Set(FONTS.map((f) => f.group))].map((group) => ({
  group,
  options: FONTS.filter((f) => f.group === group).map((f) => ({ value: f.name, label: f.name })),
}));

const style = (p) => ({
  fontFamily: fontFamily(p.font), fontSize: p.size, fontWeight: p.weight, lineHeight: p.line, letterSpacing: `${p.spacing}em`,
});

function PartControls({ title, part, onChange, sizes }) {
  return (
    <Group title={title}>
      <Select
        label="폰트" value={part.font} options={GROUPS}
        onChange={(font) => onChange({ font, weight: nearestWeight(font, part.weight) })}
      />
      <Select
        label="굵기" value={part.weight}
        options={getFont(part.font).weights.map((w) => ({ value: w, label: String(w) }))}
        onChange={(w) => onChange({ weight: Number(w) })}
        hint={getFont(part.font).weights.length === 1 ? '이 폰트는 한 가지 굵기만 제공합니다.' : undefined}
      />
      <Slider label="크기" min={sizes[0]} max={sizes[1]} value={part.size} onChange={(size) => onChange({ size })} />
      <Slider label="행간" min={0.9} max={2.4} step={0.05} unit="" value={part.line} onChange={(line) => onChange({ line })} />
      <Slider label="자간" min={-0.1} max={0.3} step={0.005} unit="em" value={part.spacing} onChange={(spacing) => onChange({ spacing })} />
    </Group>
  );
}

function Specimen({ name, heading, body, title, text }) {
  return (
    <div className={s.specimen} data-testid="specimen">
      <p className={s.pairName}>{name}</p>
      <h3 style={style(heading)}>{title}</h3>
      <p className={s.body} style={style(body)}>{text}</p>
    </div>
  );
}

export default function FontPairing() {
  const [st, set, reset, share] = useToolState('font-pairing', DEFAULTS);
  const { heading, body, view } = st;
  const other = PAIRINGS.find((p) => p.name === st.compare) ?? PAIRINGS[0];
  const comparing = view === 'compare';
  const uses = [{ name: heading.font, weight: heading.weight }, { name: body.font, weight: body.weight }];
  const status = useGoogleFonts([
    ...uses,
    ...(comparing ? [{ name: other.heading, weight: other.headingWeight }, { name: other.body, weight: other.bodyWeight }] : []),
  ]);

  const apply = (p) =>
    set((x) => ({
      heading: { ...x.heading, font: p.heading, weight: p.headingWeight },
      body: { ...x.body, font: p.body, weight: p.bodyWeight },
    }));
  const copyText = { title: st.title || ' ', text: st.text || ' ' };

  return (
    <ToolLayout
      toolId="font-pairing"
      share={share}
      pin="scroll"
      onReset={reset}
      onRandom={() => apply(pick(PAIRINGS.filter((p) => p.heading !== heading.font)))}
      controls={
        <>
          <Presets
            items={PAIRINGS} title="폰트 조합 프리셋" onSelect={apply}
            isActive={(p) => p.heading === heading.font && p.body === body.font}
          />
          <PartControls title="제목" part={heading} sizes={[20, 96]} onChange={(v) => set((x) => ({ heading: { ...x.heading, ...v } }))} />
          <PartControls title="본문" part={body} sizes={[12, 28]} onChange={(v) => set((x) => ({ body: { ...x.body, ...v } }))} />
          <Group title="미리보기 문장">
            <TextField label="제목 문장" value={st.title} maxLength={120} onChange={(title) => set({ title })} />
            <TextField label="본문 문장" multiline value={st.text} maxLength={1000} onChange={(text) => set({ text })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div className={s.bar}>
            <Segmented label="보기" hideLabel value={view} onChange={(v) => set({ view: v })}
              options={[{ value: 'single', label: '한 조합' }, { value: 'compare', label: '비교' }]} />
            {comparing && (
              <Select label="비교할 조합" value={other.name} onChange={(compare) => set({ compare })}
                options={PAIRINGS.map((p) => ({ value: p.name, label: p.name }))} />
            )}
          </div>
          <p className={s.status} role="status" data-status={status}>
            {status === 'loading' && '폰트를 불러오는 중입니다.'}
            {status === 'fallback' && '일부 폰트를 불러오지 못해 시스템 폰트로 보여 드립니다. 인터넷 연결을 확인해 주세요.'}
          </p>
          <div className={s.pair} data-compare={comparing}>
            <Specimen name={`${heading.font} / ${body.font}`} heading={heading} body={body} {...copyText} />
            {comparing && (
              <Specimen
                name={`${other.heading} / ${other.body}`}
                heading={{ ...heading, font: other.heading, weight: other.headingWeight }}
                body={{ ...body, font: other.body, weight: other.bodyWeight }}
                {...copyText}
              />
            )}
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: pairingCss(heading, body) }, { label: 'HTML', code: linkHtml(googleUrl(uses)) }]}
    />
  );
}
