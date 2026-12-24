import { useEffect, useRef, useState } from 'react';
import { Download, ImageUp } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Segmented, Select, Slider, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { contrastRatio, hslToHex, readableOn } from '../../lib/color.js';
import { canvasToBlob, downloadBlob } from '../../lib/download.js';
import { pick, randInt } from '../../lib/random.js';
import { makeZip } from '../../lib/zip.js';
import { FONTS, SHAPES, drawIcon, faviconHtml, makeIco, manifest } from './favicon.js';
import s from './favicon.module.css';

const DEFAULTS = {
  mode: 'text', text: 'F', bg: '#34332F', color: '#F7F5F0', shape: 'rounded', font: 'sans', weight: 700,
  fontScale: 66, imageScale: 76, siteName: 'My Site', path: '/',
};
const isValid = (st) => ['text', 'image'].includes(st.mode) && SHAPES.some((x) => x.value === st.shape) && FONTS.some((x) => x.value === st.font);
const PRESETS = [
  ['Ink', '#34332F', '#F7F5F0', 'rounded'], ['Clay', '#B5764A', '#FFFFFF', 'circle'], ['Forest', '#2F4538', '#D9A441', 'rounded'],
  ['Navy', '#23395B', '#FFFFFF', 'square'], ['Sun', '#F2C94C', '#34332F', 'circle'], ['Plum', '#F0DDE2', '#7B3F61', 'rounded'],
].map(([name, bg, color, shape]) => ({
  name, bg, color, shape,
  thumb: { width: 34, height: 34, borderRadius: { rounded: 8, circle: 17, square: 0 }[shape], background: `linear-gradient(${color}, ${color}) center / 14px 5px no-repeat, ${bg}` },
}));
const SIZES = [16, 32, 48, 180];

export default function FaviconGenerator() {
  const [st, set, reset, share] = useToolState('favicon-generator', DEFAULTS, isValid);
  const [image, setImage] = useState(null);
  const [icons, setIcons] = useState(null);
  const file = useRef();
  const { notify } = useApp();
  // 올린 이미지는 저장하지 않으므로, 이미지가 없으면 글자 아이콘을 보여 줍니다.
  const view = st.mode === 'image' && !image ? { ...st, mode: 'text' } : st;
  const viewKey = JSON.stringify(view);

  useEffect(() => {
    let alive = true;
    const current = JSON.parse(viewKey);
    document.fonts.load(`${current.weight} 40px "Pretendard Variable"`, current.text || 'A').catch(() => {}).then(() => {
      if (!alive) return;
      const url = (size, full) => {
        const c = document.createElement('canvas');
        drawIcon(c, current, size, image, full);
        return c.toDataURL('image/png');
      };
      setIcons({ large: url(512), app: url(180, true), ...Object.fromEntries(SIZES.map((n) => [n, url(n, n === 180)])) });
    });
    return () => {
      alive = false;
    };
  }, [viewKey, image]);

  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement('canvas');
      // 크기 정보가 없는 SVG는 512px로 그립니다.
      const k = 1024 / Math.max(img.naturalWidth || 512, img.naturalHeight || 512);
      c.width = Math.max(1, Math.round((img.naturalWidth || 512) * k));
      c.height = Math.max(1, Math.round((img.naturalHeight || 512) * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      setImage(c);
      set({ mode: 'image' });
    } catch {
      notify('이미지를 열 수 없습니다. PNG, SVG, JPG 파일을 골라 주세요.', 'error');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const download = async () => {
    try {
      const png = async (size, full) => {
        const c = document.createElement('canvas');
        drawIcon(c, view, size, image, full);
        return new Uint8Array(await (await canvasToBlob(c)).arrayBuffer());
      };
      const ico = makeIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size) }))));
      const text = (t) => new TextEncoder().encode(t);
      const zip = makeZip([
        { name: 'favicon.ico', data: ico },
        { name: 'apple-touch-icon.png', data: await png(180, true) },
        { name: 'icon-192.png', data: await png(192) },
        { name: 'icon-512.png', data: await png(512) },
        { name: 'site.webmanifest', data: text(manifest(st)) },
        { name: 'head.html', data: text(faviconHtml(st)) },
      ]);
      downloadBlob(new Blob([zip], { type: 'application/zip' }), 'favicon.zip');
      notify('아이콘 파일을 ZIP으로 저장했습니다.');
    } catch {
      notify('파일을 만들지 못했습니다. 다시 시도해 주세요.', 'error');
    }
  };

  const tab = (theme) => (
    <div className={s.tab} data-theme={theme}>
      {icons && <img src={icons[32]} width="16" height="16" alt="" />}
      <span>{st.siteName.trim() || 'My site'}</span>
    </div>
  );

  return (
    <ToolLayout
      toolId="favicon-generator"
      share={share}
      pin
      extras={[[image, setImage]]}
      onReset={() => { reset(); setImage(null); }}
      onRandom={() => {
        const bg = hslToHex({ h: randInt(0, 359), s: randInt(25, 75), l: pick([22, 32, 45, 82, 90]) });
        set({ bg, color: readableOn(bg), shape: pick(SHAPES).value });
      }}
      controls={
        <>
          <Group title="아이콘">
            <Segmented label="종류" hideLabel value={st.mode} onChange={(mode) => set({ mode })} options={[{ value: 'text', label: '글자' }, { value: 'image', label: '이미지' }]} />
            {st.mode === 'text' ? (
              <>
                <TextField label="글자" value={st.text} maxLength={12} onChange={(text) => set({ text })} hint="앞의 두 글자까지 씁니다. 작은 탭에서는 한 글자가 가장 잘 보입니다. 이모지도 됩니다." />
                <Select label="글꼴" value={st.font} options={FONTS} onChange={(font) => set({ font })} />
                <Select label="굵기" value={st.weight} options={[400, 500, 600, 700, 800, 900].map((w) => ({ value: w, label: String(w) }))} onChange={(w) => set({ weight: Number(w) })} />
                <Slider label="글자 크기" min={30} unit="%" value={st.fontScale} onChange={(fontScale) => set({ fontScale })} />
              </>
            ) : (
              <>
                <input ref={file} type="file" accept="image/*" hidden onChange={onFile} data-testid="file" />
                <Button icon={ImageUp} onClick={() => file.current.click()}>{image ? '다른 이미지로 바꾸기' : '이미지 올리기'}</Button>
                <p className={s.tip}>{image ? '이미지는 이 브라우저 안에서만 처리합니다.' : '배경이 투명한 정사각형 로고가 가장 좋습니다. 올리기 전에는 글자 아이콘이 보입니다.'}</p>
                <Slider label="이미지 크기" min={20} unit="%" value={st.imageScale} onChange={(imageScale) => set({ imageScale })} />
              </>
            )}
          </Group>
          <Group title="모양과 색상">
            <Segmented label="모양" value={st.shape} options={SHAPES} onChange={(shape) => set({ shape })} />
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
            {st.mode === 'text' && <ColorField label="글자색" value={st.color} onChange={(color) => set({ color })} />}
            {st.mode === 'text' && contrastRatio(st.color, st.bg) < 3 && <p className={s.warn}>글자와 배경의 차이가 작아 브라우저 탭에서 잘 보이지 않을 수 있습니다.</p>}
          </Group>
          <Presets items={PRESETS} isActive={(p) => p.bg === st.bg && p.color === st.color && p.shape === st.shape} onSelect={({ bg, color, shape }) => set({ bg, color, shape })} />
          <Group title="사이트 정보">
            <TextField label="사이트 이름" value={st.siteName} maxLength={40} onChange={(siteName) => set({ siteName })} />
            <TextField label="파일을 올릴 경로" value={st.path} maxLength={80} onChange={(path) => set({ path })} hint="사이트 맨 위 폴더면 / 그대로 두세요. 하위 폴더면 /저장소이름/처럼 적습니다." />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          <div className={s.large}>{icons && <img data-testid="result" src={icons.large} alt="파비콘 미리보기" />}</div>
          <div className={s.contexts}>
            <div className={s.tabs}>{tab('light')}{tab('dark')}</div>
            <div className={s.home}>{icons && <img src={icons.app} alt="" />}<span>{st.siteName.trim() || 'My site'}</span></div>
          </div>
        </div>
      }
      actions={<Button icon={Download} variant="primary" onClick={download}>ZIP 다운로드</Button>}
      code={[{ label: 'HTML', code: faviconHtml(st) }, { label: 'site.webmanifest', code: manifest(st) }]}
    >
      <section className={s.sizes} aria-label="실제 크기">
        <h2>실제 크기</h2>
        <ul>
          {SIZES.map((n) => <li key={n}>{icons && <img src={icons[n]} width={n} height={n} alt="" />}<span>{n}px</span></li>)}
        </ul>
      </section>
    </ToolLayout>
  );
}
