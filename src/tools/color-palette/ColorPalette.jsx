import { Download, Lock, LockOpen, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import CopyButton from '../../components/ui/CopyButton.jsx';
import { ColorField, Group, Presets, Select } from '../../components/ui/Fields.jsx';
import SendColors from '../../components/ui/SendColors.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { formatHsl, formatRgb, hexToHsl, readableOn } from '../../lib/color.js';
import { canvasToBlob, downloadBlob } from '../../lib/download.js';
import { SCHEMES, buildPalette, fillUnlocked, paletteCss, randomBase } from './palette.js';
import s from './palette.module.css';

const make = (base, scheme) => ({
  scheme,
  colors: buildPalette(base, scheme).map((hex) => ({ hex, locked: false })),
});
const DEFAULTS = make('#B5764A', 'complementary');

const isValid = (st) => st.colors.length === 5 && SCHEMES.some((x) => x.value === st.scheme);

const PRESETS = [
  ['Clay', '#B5764A', 'complementary'], ['Olive', '#7A8450', 'analogous'], ['Harbor', '#2F6690', 'split'],
  ['Plum', '#7B3F61', 'mono'], ['Citrus', '#D9A21B', 'triadic'], ['Ink', '#3A3F58', 'mono'],
].map(([name, base, scheme]) => {
  const c = buildPalette(base, scheme);
  const stops = c.map((x, i) => `${x} ${i * 20}% ${(i + 1) * 20}%`).join(', ');
  return { name, base, scheme, thumb: { background: `linear-gradient(90deg, ${stops})` } };
});

async function drawPng(colors) {
  const w = 1600;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const cw = w / colors.length;
  colors.forEach(({ hex }, i) => {
    ctx.fillStyle = hex;
    ctx.fillRect(Math.floor(i * cw), 0, Math.ceil(cw), h);
    ctx.fillStyle = readableOn(hex);
    ctx.font = '600 38px "Schibsted Grotesk Variable", sans-serif';
    ctx.fillText(hex, i * cw + 32, h - 104);
    ctx.font = '400 21px "Schibsted Grotesk Variable", sans-serif';
    ctx.fillText(formatRgb(hex), i * cw + 32, h - 68);
    ctx.fillText(formatHsl(hex), i * cw + 32, h - 38);
  });
  return canvasToBlob(canvas);
}

export default function ColorPalette() {
  const [{ scheme, colors }, set, reset, share] = useToolState('color-palette', DEFAULTS, isValid);
  const { copy, notify } = useApp();
  const base = colors[0].hex;
  const allLocked = colors.every((c) => c.locked);

  const regenerate = (nextBase, nextScheme, vary) =>
    set((st) => ({
      scheme: nextScheme,
      colors: fillUnlocked(st.colors, buildPalette(nextBase, nextScheme, vary)).map((c, i) =>
        i === 0 ? { ...c, hex: nextBase } : c,
      ),
    }));
  const toggleLock = (i) =>
    set((st) => ({ colors: st.colors.map((c, j) => (j === i ? { ...c, locked: !c.locked } : c)) }));

  const download = async () => {
    try {
      downloadBlob(await drawPng(colors), `palette-${base.slice(1)}.png`);
      notify('PNG를 저장했습니다.');
    } catch {
      notify('PNG를 만들지 못했습니다. 다시 시도해 주세요.', 'error');
    }
  };

  return (
    <ToolLayout
      toolId="color-palette"
      share={share}
      onReset={reset}
      onRandom={() => regenerate(colors[0].locked ? base : randomBase(), scheme, true)}
      controls={
        <>
          <Group title="메인 컬러" hint="이 색을 기준으로 나머지 네 색을 계산합니다.">
            <ColorField label="메인 컬러" hideLabel value={base} onChange={(hex) => regenerate(hex, scheme)} />
            {hexToHsl(base).s < 1 && <p className={s.note}>무채색은 색조가 없어 어떤 방식을 골라도 회색 계열만 나옵니다.</p>}
          </Group>
          <Group title="배색 방식">
            <Select
              label="방식"
              value={scheme}
              options={SCHEMES}
              onChange={(v) => regenerate(base, v)}
              hint={SCHEMES.find((x) => x.value === scheme)?.hint}
            />
            <Button icon={RefreshCw} disabled={allLocked} onClick={() => regenerate(base, scheme, true)}>
              고정하지 않은 색 다시 만들기
            </Button>
          </Group>
          <Presets
            items={PRESETS}
            isActive={(p) => p.base === base && p.scheme === scheme}
            onSelect={(p) => set(make(p.base, p.scheme))}
          />
        </>
      }
      preview={
        <ul className={s.swatches}>
          {colors.map((c, i) => (
            <li key={i} style={{ background: c.hex, color: readableOn(c.hex) }} data-testid="swatch">
              <button
                type="button"
                className={s.lock}
                aria-pressed={c.locked}
                aria-label={`${i + 1}번 색 고정`}
                title={c.locked ? '고정 해제' : '이 색 고정'}
                onClick={() => toggleLock(i)}
              >
                {c.locked ? <Lock size={18} /> : <LockOpen size={18} strokeWidth={1.5} />}
              </button>
              <button type="button" className={s.fill} aria-label={`${c.hex} 복사`} title="클릭해서 HEX 복사" onClick={() => copy(c.hex, c.hex)} />
              <div className={s.values}>
                {[c.hex, formatRgb(c.hex), formatHsl(c.hex)].map((v) => (
                  <button key={v} type="button" title="클릭해서 복사" onClick={() => copy(v, v)}>{v}</button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      }
      actions={
        <>
          <CopyButton text={colors.map((c) => c.hex).join(', ')} label="팔레트">팔레트 전체 복사</CopyButton>
          <Button icon={Download} onClick={download}>PNG 다운로드</Button>
        </>
      }
      code={[{ label: 'CSS', code: paletteCss(colors) }]}
    >
      <SendColors from="color-palette" colors={colors.map((c) => c.hex)} />
    </ToolLayout>
  );
}
