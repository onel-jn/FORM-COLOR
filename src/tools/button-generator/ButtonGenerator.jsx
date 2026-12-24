import { ColorField, Group, Presets, Select, Slider, TextField, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { contrastRatio, formatRatio } from '../../lib/color.js';
import { buttonCss, buttonHtml, buttonRules, randomButton, toReact } from './button.js';
import s from './button.module.css';

const DEFAULTS = {
  text: '프로젝트 시작하기', bg: '#34332F', color: '#FFFFFF', padX: 28, padY: 14, radius: 6,
  borderWidth: 0, borderColor: '#34332F', fontSize: 16, fontWeight: 600,
  shadow: false, shadowY: 8, shadowBlur: 20, shadowColor: '#34332F', shadowOpacity: 25,
  hoverBg: '#7F6343', hoverColor: '#FFFFFF', hoverBorder: '#7F6343', hoverLift: 0, duration: 200, disabledOpacity: 45,
};
const PRESETS = [
  ['Solid', {}],
  ['Outline', { bg: '#FFFFFF', color: '#34332F', borderWidth: 1, hoverBg: '#34332F', hoverBorder: '#34332F' }],
  ['Pill', { bg: '#2F4538', borderColor: '#2F4538', radius: 60, hoverBg: '#456452', hoverBorder: '#456452' }],
  ['Soft', { bg: '#EFE4D4', color: '#5C452B', radius: 12, hoverBg: '#E3D2BA', hoverColor: '#5C452B' }],
  ['Raised', { bg: '#23395B', radius: 10, shadow: true, shadowColor: '#23395B', shadowOpacity: 35, hoverBg: '#2F4C78', hoverLift: 2 }],
  ['Block', { bg: '#F2C94C', color: '#34332F', borderWidth: 2, radius: 0, shadow: true, shadowY: 5, shadowBlur: 0, shadowOpacity: 100, hoverBg: '#FFDF7E', hoverColor: '#34332F', hoverBorder: '#34332F', hoverLift: 2 }],
].map(([name, v]) => {
  const value = { ...DEFAULTS, ...v };
  const { base } = buttonRules(value);
  return { name, value, thumb: { ...toReact(base), width: 50, height: 22, padding: 0, transition: 'none' } };
});

export default function ButtonGenerator() {
  const [st, set, reset, share] = useToolState('button-generator', DEFAULTS);
  const r = buttonRules(st);
  const label = st.text.trim() || 'Button';
  const low = [['기본', contrastRatio(st.color, st.bg)], ['Hover', contrastRatio(st.hoverColor, st.hoverBg)]].filter(([, x]) => x < 4.5);

  return (
    <ToolLayout
      toolId="button-generator"
      share={share}
      pin
      onReset={reset}
      onRandom={() => set(randomButton())}
      controls={
        <>
          <Presets
            items={PRESETS}
            isActive={(p) => Object.entries(p.value).every(([k, v]) => k === 'text' || st[k] === v)}
            onSelect={(p) => set({ ...p.value, text: st.text })}
          />
          <Group title="기본">
            <TextField label="버튼 텍스트" value={st.text} maxLength={40} onChange={(text) => set({ text })} />
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
            <ColorField label="텍스트 색상" value={st.color} onChange={(color) => set({ color })} />
            <Slider label="Padding 가로" max={80} value={st.padX} onChange={(padX) => set({ padX })} />
            <Slider label="Padding 세로" max={40} value={st.padY} onChange={(padY) => set({ padY })} />
            <Slider label="Border Radius" max={60} value={st.radius} onChange={(radius) => set({ radius })} />
          </Group>
          <Group title="글자">
            <Slider label="Font Size" min={10} max={32} value={st.fontSize} onChange={(fontSize) => set({ fontSize })} />
            <Select label="Font Weight" value={st.fontWeight} onChange={(w) => set({ fontWeight: Number(w) })}
              options={[400, 500, 600, 700, 800].map((w) => ({ value: w, label: String(w) }))} />
          </Group>
          <Group title="Border">
            <Slider label="두께" max={8} value={st.borderWidth} onChange={(borderWidth) => set({ borderWidth })} hint={st.borderWidth ? undefined : '0이면 테두리가 없습니다.'} />
            {st.borderWidth > 0 && <ColorField label="테두리 색" value={st.borderColor} onChange={(borderColor) => set({ borderColor })} />}
          </Group>
          <Group title="Box Shadow">
            <Toggle label="그림자 사용" checked={st.shadow} onChange={(shadow) => set({ shadow })} />
            {st.shadow && (
              <>
                <Slider label="Y Offset" max={40} value={st.shadowY} onChange={(shadowY) => set({ shadowY })} />
                <Slider label="Blur" max={60} value={st.shadowBlur} onChange={(shadowBlur) => set({ shadowBlur })} />
                <ColorField label="그림자 색" value={st.shadowColor} onChange={(shadowColor) => set({ shadowColor })} />
                <Slider label="Opacity" unit="%" value={st.shadowOpacity} onChange={(shadowOpacity) => set({ shadowOpacity })} />
              </>
            )}
          </Group>
          <Group title="Hover 상태" hint="마우스를 올렸을 때의 모습입니다.">
            <ColorField label="Hover 배경색" value={st.hoverBg} onChange={(hoverBg) => set({ hoverBg })} />
            <ColorField label="Hover 텍스트 색상" value={st.hoverColor} onChange={(hoverColor) => set({ hoverColor })} />
            {st.borderWidth > 0 && <ColorField label="Hover 테두리 색" value={st.hoverBorder} onChange={(hoverBorder) => set({ hoverBorder })} />}
            <Slider label="위로 이동" max={10} value={st.hoverLift} onChange={(hoverLift) => set({ hoverLift })} />
            <Slider label="전환 시간" max={1000} step={50} unit="ms" value={st.duration} onChange={(duration) => set({ duration })} />
          </Group>
          <Group title="Disabled 상태">
            <Slider label="Opacity" min={10} unit="%" value={st.disabledOpacity} onChange={(disabledOpacity) => set({ disabledOpacity })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <style>{buttonCss(st, 'fc-demo-button')}</style>
          <div className={s.main}>
            <button type="button" className="fc-demo-button" data-testid="result">{label}</button>
            <p>마우스를 올리거나 Tab 키로 이동해 실제 동작을 확인하세요.</p>
          </div>
          <dl className={s.states}>
            <div><dt>기본</dt><dd><span className={s.state} style={toReact(r.base)}>{label}</span></dd></div>
            <div><dt>Hover</dt><dd><span className={s.state} style={toReact({ ...r.base, ...r.hover })}>{label}</span></dd></div>
            <div><dt>Disabled</dt><dd><button type="button" disabled className="fc-demo-button">{label}</button></dd></div>
          </dl>
        </div>
      }
      code={[{ label: 'CSS', code: buttonCss(st) }, { label: 'HTML', code: buttonHtml(st) }]}
    >
      {low.length > 0 && (
        <p className={s.warn} role="status">
          {low.map(([n, x]) => `${n} 상태의 대비가 ${formatRatio(x)}:1`).join(', ')}입니다. 글자가 잘 읽히려면 4.5:1 이상이 좋습니다.
        </p>
      )}
    </ToolLayout>
  );
}
