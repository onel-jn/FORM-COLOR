import { Download } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, NumberField, Presets, Slider, TextField, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { hslToHex, readableOn } from '../../lib/color.js';
import { downloadBlob, svgToPng } from '../../lib/download.js';
import { randInt } from '../../lib/random.js';
import { MAX_SIZE, fontSizeOf, imgHtml, placeholderSvg, toDataUri } from './placeholder.js';
import s from './placeholder.module.css';

const DEFAULTS = { width: 1200, height: 800, bg: '#E8DCCB', fg: '#5C452B', text: '', auto: true, fontSize: 64 };
const isValid = (st) => [st.width, st.height].every((n) => n >= 16 && n <= MAX_SIZE);
const thumb = (w, h) => {
  const k = 40 / Math.max(w, h);
  return { width: w * k, height: h * k, background: 'var(--accent)' };
};
const SIZES = [
  ['가로형 3:2', 1200, 800], ['와이드 16:9', 1600, 900], ['배너 3:1', 1500, 500],
  ['세로형 4:5', 1080, 1350], ['스토리 9:16', 1080, 1920], ['정사각형', 1000, 1000],
].map(([name, width, height]) => ({ name, width, height, thumb: thumb(width, height) }));
const COLORS = [
  ['Sand', '#E8DCCB', '#5C452B'], ['Stone', '#D5D2CB', '#4A4842'], ['Ink', '#34332F', '#F7F5F0'],
  ['Sage', '#CBD5C0', '#2F4538'], ['Mist', '#C9D6DF', '#23395B'], ['Clay', '#C98F5E', '#2A1C10'],
].map(([name, bg, fg]) => ({ name, bg, fg, thumb: { background: `linear-gradient(${fg}, ${fg}) center / 22px 5px no-repeat, ${bg}` } }));

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function ratioText(w, h) {
  const g = gcd(w, h);
  return w / g <= 32 && h / g <= 32 ? `${w / g}:${h / g}` : `${(w / h).toFixed(2)}:1`;
}

export default function PlaceholderImage() {
  const [st, set, reset, share] = useToolState('placeholder-image', DEFAULTS, isValid);
  const { notify } = useApp();
  const svg = placeholderSvg(st);
  const name = `placeholder-${st.width}x${st.height}`;

  const downloadPng = async () => {
    try {
      downloadBlob(await svgToPng(svg, st.width, st.height), `${name}.png`);
      notify('PNG를 저장했습니다.');
    } catch {
      notify('PNG를 만들지 못했습니다. 크기를 줄여 다시 시도해 주세요.', 'error');
    }
  };

  return (
    <ToolLayout
      toolId="placeholder-image"
      share={share}
      pin
      onReset={reset}
      onRandom={() => {
        const bg = hslToHex({ h: randInt(0, 359), s: randInt(12, 45), l: randInt(25, 85) });
        set({ bg, fg: readableOn(bg) });
      }}
      controls={
        <>
          <Group title="크기">
            <div className={s.size}>
              <NumberField label="Width" unit="px" min={16} max={MAX_SIZE} value={st.width} onChange={(width) => set({ width })} />
              <NumberField label="Height" unit="px" min={16} max={MAX_SIZE} value={st.height} onChange={(height) => set({ height })} />
            </div>
            <p className={s.note}>16px부터 {MAX_SIZE}px까지 입력할 수 있습니다.</p>
          </Group>
          <Presets title="비율 프리셋" items={SIZES} isActive={(p) => p.width === st.width && p.height === st.height} onSelect={({ width, height }) => set({ width, height })} />
          <Group title="문구">
            <TextField label="표시 문구" value={st.text} maxLength={60} placeholder={`${st.width} × ${st.height}`} hint="비워 두면 이미지 크기가 표시됩니다." onChange={(text) => set({ text })} />
            <Toggle label="글자 크기 자동 맞춤" checked={st.auto} onChange={(auto) => set({ auto, ...(auto ? {} : { fontSize: Math.min(400, fontSizeOf(st)) }) })} />
            {!st.auto && <Slider label="Font Size" min={6} max={400} value={st.fontSize} onChange={(fontSize) => set({ fontSize })} />}
          </Group>
          <Group title="색상">
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
            <ColorField label="텍스트 색상" value={st.fg} onChange={(fg) => set({ fg })} />
          </Group>
          <Presets title="색상 프리셋" items={COLORS} isActive={(p) => p.bg === st.bg && p.fg === st.fg} onSelect={({ bg, fg }) => set({ bg, fg })} />
        </>
      }
      previewLabel={`Preview (${ratioText(st.width, st.height)})`}
      preview={
        <div className={s.stage}>
          <img data-testid="result" src={toDataUri(svg)} width={st.width} height={st.height} alt={`${st.width}×${st.height} 플레이스홀더 미리보기`} />
        </div>
      }
      actions={
        <>
          <Button icon={Download} variant="primary" onClick={downloadPng}>PNG 다운로드</Button>
          <Button icon={Download} onClick={() => { downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${name}.svg`); notify('SVG를 저장했습니다.'); }}>SVG 다운로드</Button>
        </>
      }
      code={[{ label: 'SVG', code: svg }, { label: 'img 태그', code: imgHtml(st, svg) }, { label: 'CSS', code: `background-image: url("${toDataUri(svg)}");` }]}
    />
  );
}
