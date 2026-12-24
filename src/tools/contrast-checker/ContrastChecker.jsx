import { ArrowUpDown, Check, X } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, TextField } from '../../components/ui/Fields.jsx';
import SendColors from '../../components/ui/SendColors.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { mostVivid } from '../../lib/colorHandoff.js';
import { contrastRatio, formatRatio, hslToHex, suggestColor } from '../../lib/color.js';
import { randInt } from '../../lib/random.js';
import s from './contrast.module.css';

const DEFAULTS = { fg: '#34332F', bg: '#F7F5F0', text: '모두가 읽을 수 있는 디자인이 좋은 디자인입니다.' };
const PRESETS = [
  ['Ink', '#34332F', '#F7F5F0'], ['Accent', '#B59A7A', '#FFFFFF'], ['Forest', '#F1EFE3', '#2F4538'],
  ['Navy', '#D9E4EE', '#23395B'], ['Gray', '#8C867C', '#FFFFFF'], ['Coral', '#FFFFFF', '#C94F3D'],
].map(([name, fg, bg]) => ({ name, fg, bg, thumb: { background: `linear-gradient(135deg, ${fg} 50%, ${bg} 50%)` } }));

const CHECKS = [
  { id: 'aa', level: 'AA', name: '일반 텍스트', min: 4.5 },
  { id: 'aa-large', level: 'AA', name: '큰 텍스트', min: 3 },
  { id: 'aaa', level: 'AAA', name: '일반 텍스트', min: 7 },
  { id: 'aaa-large', level: 'AAA', name: '큰 텍스트', min: 4.5 },
];

function advice(ratio) {
  if (ratio >= 7) return '모든 기준을 통과했습니다. 어떤 크기의 글자에도 쓸 수 있습니다.';
  if (ratio >= 4.5) return 'AA를 통과했습니다. 본문에 써도 되지만, AAA가 필요하면 아래 추천 색을 적용해 보세요.';
  if (ratio >= 3) return '큰 글자나 아이콘에만 쓸 수 있습니다. 본문에 쓰려면 아래 추천 색으로 대비를 높이세요.';
  return '글자색으로 쓰기 어려운 조합입니다. 두 색의 밝기 차이를 키우거나 아래 추천 색을 적용하세요.';
}

function Suggestion({ target, st, set }) {
  const items = [['글자색', 'fg', suggestColor(st.fg, st.bg, target)], ['배경색', 'bg', suggestColor(st.bg, st.fg, target)]];
  return (
    <div className={s.suggest}>
      <h3>{target === 4.5 ? 'AA' : 'AAA'} 기준({target}:1)을 맞추려면</h3>
      <ul>
        {items.map(([name, key, hex]) =>
          hex ? (
            <li key={key}>
              <i style={{ background: hex }} aria-hidden="true" />
              <span>{name}을 <b>{hex}</b>로</span>
              <Button size="small" aria-label={`${name}에 ${hex} 적용`} onClick={() => set({ [key]: hex })}>적용</Button>
            </li>
          ) : (
            <li key={key} className={s.none}>{name}만 바꿔서는 맞출 수 없습니다.</li>
          ),
        )}
      </ul>
    </div>
  );
}

export default function ContrastChecker() {
  const [st, set, reset, share] = useToolState('contrast-checker', DEFAULTS);
  const ratio = contrastRatio(st.fg, st.bg);
  const text = st.text || '텍스트 미리보기';

  return (
    <ToolLayout
      toolId="contrast-checker"
      share={share}
      pin
      onReset={reset}
      onRandom={() => {
        const h = randInt(0, 359);
        const dark = hslToHex({ h, s: randInt(20, 70), l: randInt(12, 32) });
        const light = hslToHex({ h: h + randInt(-40, 40), s: randInt(20, 70), l: randInt(84, 96) });
        set(Math.random() < 0.5 ? { fg: dark, bg: light } : { fg: light, bg: dark });
      }}
      controls={
        <>
          <Group title="색상">
            <ColorField label="전경색 (글자)" value={st.fg} onChange={(fg) => set({ fg })} />
            <Button icon={ArrowUpDown} onClick={() => set((p) => ({ fg: p.bg, bg: p.fg }))}>두 색 서로 바꾸기</Button>
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
          </Group>
          <Presets items={PRESETS} isActive={(p) => p.fg === st.fg && p.bg === st.bg} onSelect={({ fg, bg }) => set({ fg, bg })} />
          <Group title="미리보기 문장">
            <TextField label="문장" value={st.text} maxLength={120} onChange={(v) => set({ text: v })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage} style={{ color: st.fg, background: st.bg }}>
          <p className={s.ratio} data-testid="ratio" aria-live="polite">{formatRatio(ratio)}<span>:1</span></p>
          <div>
            <p className={s.large}>{text}</p>
            <p className={s.normal}>{text}</p>
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: `color: ${st.fg};\nbackground-color: ${st.bg};` }]}
    >
      <section className={s.results} aria-label="WCAG 검사 결과">
        <ul className={s.checks}>
          {CHECKS.map((c) => {
            const pass = ratio >= c.min;
            return (
              <li key={c.id} data-pass={pass} data-testid={c.id}>
                <span className={s.level}>{c.level}</span>
                <span>{c.name}<small>{c.min}:1 이상</small></span>
                <strong>{pass ? <Check size={17} aria-hidden="true" /> : <X size={17} aria-hidden="true" />}{pass ? '통과' : '미달'}</strong>
              </li>
            );
          })}
        </ul>
        <p className={s.advice}>{advice(ratio)}</p>
        {ratio < 7 && (
          <div className={s.suggestions}>
            {ratio < 4.5 && <Suggestion target={4.5} st={st} set={set} />}
            <Suggestion target={7} st={st} set={set} />
          </div>
        )}
        <p className={s.note}>큰 텍스트는 24px 이상, 또는 굵은 글씨로 18.66px 이상을 말합니다. (WCAG 2.2)</p>
      </section>
      <SendColors from="contrast-checker" colors={[st.fg, st.bg]} main={mostVivid([st.fg, st.bg])} />
    </ToolLayout>
  );
}
