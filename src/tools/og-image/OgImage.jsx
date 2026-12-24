import { useEffect, useRef, useState } from 'react';
import { Download, ImageUp, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Segmented, Select, Slider, TextField, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { contrastRatio, formatRatio, hslToHex, readableOn } from '../../lib/color.js';
import { canvasToBlob, downloadBlob } from '../../lib/download.js';
import { pick, randInt } from '../../lib/random.js';
import { drawOg } from './draw.js';
import { SIZES, getSize, metaTags, parseUrl } from './meta.js';
import s from './og.module.css';

const DEFAULTS = {
  title: '작은 브랜드를 위한 웹디자인 가이드', description: '색상부터 타이포그래피까지, 처음 만드는 웹사이트에 필요한 기준을 한 번에 정리했습니다.',
  siteName: 'Studio Note', url: 'https://example.com/guide', imageUrl: 'https://example.com/og/guide.png',
  size: '1200x630', layout: 'corner', bg: '#34332F', color: '#F7F5F0', accent: '#B59A7A',
  titleSize: 88, weight: 700, showDescription: true, overlay: 60,
};
const LAYOUTS = [{ value: 'corner', label: '도형' }, { value: 'split', label: '분할' }, { value: 'center', label: '가운데' }, { value: 'frame', label: '액자' }];
const isValid = (st) => LAYOUTS.some((l) => l.value === st.layout) && SIZES.some((x) => x.value === st.size);
const PRESETS = [
  ['Ink', '#34332F', '#F7F5F0', '#B59A7A'], ['Paper', '#F7F5F0', '#34332F', '#C98F5E'], ['Forest', '#2F4538', '#F1EFE3', '#D9A441'],
  ['Harbor', '#23395B', '#F0EDE6', '#D98E73'], ['Plum', '#F5EDEA', '#4A2C3D', '#E0A08A'], ['Citrus', '#F2C94C', '#34332F', '#FFFFFF'],
].map(([name, bg, color, accent]) => ({ name, bg, color, accent, thumb: { background: `radial-gradient(circle at 100% 0, ${accent} 0 26px, transparent 26.5px), linear-gradient(${color}, ${color}) 8px 38px / 34px 5px no-repeat, ${bg}` } }));

export default function OgImage() {
  const [st, set, reset, share] = useToolState('og-image', DEFAULTS, isValid);
  const [photo, setPhoto] = useState(null);
  const [image, setImage] = useState(null);
  const canvas = useRef();
  const file = useRef();
  const { notify } = useApp();
  const size = getSize(st.size);
  const link = parseUrl(st.url);
  const ratio = contrastRatio(st.color, st.bg);

  useEffect(() => {
    let alive = true;
    drawOg(canvas.current, st, size, photo, () => alive).then(async (done) => {
      if (!done) return;
      const blob = await canvasToBlob(canvas.current);
      if (alive) setImage(URL.createObjectURL(blob));
    }).catch(() => {});
    return () => {
      alive = false;
    };
  }, [st, size, photo]);
  useEffect(() => () => image && URL.revokeObjectURL(image), [image]);

  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      setPhoto(await createImageBitmap(f));
    } catch {
      notify('이미지를 열 수 없습니다. JPG, PNG, WebP 파일을 골라 주세요.', 'error');
    }
  };
  const download = async () => {
    try {
      downloadBlob(await canvasToBlob(canvas.current), `og-image-${size.w}x${size.h}.png`);
      notify('PNG를 저장했습니다.');
    } catch {
      notify('PNG를 만들지 못했습니다. 다시 시도해 주세요.', 'error');
    }
  };

  const title = st.title.replace(/\s+/g, ' ').trim() || '페이지 제목';
  const host = link?.hostname ?? 'example.com';
  const crumbs = link ? [host, ...decode(link.pathname).split('/').filter(Boolean)].join(' › ') : host;
  const urlError = (v) => (v.trim() && !parseUrl(v) ? 'https://로 시작하는 전체 주소를 입력해 주세요.' : undefined);
  const thumb = image && <img src={image} alt="" />;

  return (
    <ToolLayout
      toolId="og-image"
      share={share}
      pin
      extras={[[photo, setPhoto]]}
      onReset={() => { reset(); setPhoto(null); }}
      onRandom={() => {
        const h = randInt(0, 359);
        const bg = hslToHex({ h, s: randInt(15, 55), l: pick([18, 26, 88, 94]) });
        set({ bg, color: readableOn(bg), accent: hslToHex({ h: h + pick([30, 150, 180, 210]), s: randInt(45, 75), l: randInt(52, 68) }), layout: pick(LAYOUTS).value });
      }}
      controls={
        <>
          <Group title="페이지 정보" hint="이미지와 메타 태그에 함께 쓰입니다.">
            <TextField label="제목" multiline rows={2} value={st.title} maxLength={120} onChange={(v) => set({ title: v })}
              hint={`${[...title].length}자. 한글 30자 안팎을 넘으면 검색 결과에서 잘릴 수 있습니다.`} />
            <TextField label="설명" multiline value={st.description} maxLength={300} onChange={(description) => set({ description })}
              hint={`${[...st.description.trim()].length}자. 앞쪽 80자 안에 핵심을 담아 주세요.`} />
            <TextField label="사이트 이름" value={st.siteName} maxLength={40} onChange={(siteName) => set({ siteName })} />
            <TextField label="페이지 주소" type="url" value={st.url} error={urlError(st.url)} onChange={(url) => set({ url })} />
            <TextField label="이미지 주소" type="url" value={st.imageUrl} error={urlError(st.imageUrl)} onChange={(imageUrl) => set({ imageUrl })}
              hint="PNG를 사이트에 올린 뒤 그 주소로 바꾸세요." />
          </Group>
          <Group title="레이아웃">
            <Segmented label="레이아웃" hideLabel value={st.layout} options={LAYOUTS} onChange={(layout) => set({ layout })} />
            <Select label="이미지 크기" value={st.size} options={SIZES} onChange={(v) => set({ size: v })} />
            <Slider label="제목 크기" min={40} max={140} value={st.titleSize} onChange={(titleSize) => set({ titleSize })} hint="자리가 모자라면 자동으로 줄어듭니다." />
            <Select label="제목 굵기" value={st.weight} options={[500, 600, 700, 800].map((w) => ({ value: w, label: String(w) }))} onChange={(w) => set({ weight: Number(w) })} />
            <Toggle label="이미지에 설명 넣기" checked={st.showDescription} onChange={(showDescription) => set({ showDescription })} />
          </Group>
          <Presets title="색상 프리셋" items={PRESETS} isActive={(p) => p.bg === st.bg && p.color === st.color && p.accent === st.accent} onSelect={({ bg, color, accent }) => set({ bg, color, accent })} />
          <Group title="색상과 배경">
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
            <ColorField label="글자색" value={st.color} onChange={(color) => set({ color })} />
            {ratio < 4.5 && <p className={s.warn}>대비가 {formatRatio(ratio)}:1입니다. 작은 썸네일에서 읽기 어려울 수 있습니다.</p>}
            <ColorField label="포인트 색" value={st.accent} onChange={(accent) => set({ accent })} />
            <input ref={file} type="file" accept="image/*" hidden onChange={onFile} data-testid="file" />
            <Button icon={ImageUp} onClick={() => file.current.click()}>{photo ? '다른 이미지로 바꾸기' : '배경 이미지 올리기'}</Button>
            {photo && (
              <>
                {st.layout !== 'split' && <Slider label="배경색 덮기" unit="%" value={st.overlay} onChange={(overlay) => set({ overlay })} hint="높을수록 글자가 잘 읽힙니다." />}
                <Button icon={Trash2} onClick={() => setPhoto(null)}>배경 이미지 빼기</Button>
              </>
            )}
          </Group>
        </>
      }
      previewLabel={`Preview (${size.w} × ${size.h})`}
      preview={<div className={s.stage}><canvas ref={canvas} width={size.w} height={size.h} role="img" aria-label={`공유 이미지 미리보기: ${title}`} data-testid="result" /></div>}
      actions={<Button icon={Download} variant="primary" onClick={download}>PNG 다운로드</Button>}
      code={[{ label: '메타 태그', code: metaTags(st) }]}
    >
      <section className={s.shares} aria-label="공유 모습 미리보기">
        <div>
          <h3>검색 결과</h3>
          <div className={s.search} data-testid="serp">
            <p className={s.site}><b>{st.siteName || host}</b><span>{crumbs}</span></p>
            <p className={s.serpTitle}>{title}</p>
            <p className={s.serpDesc}>{st.description}</p>
          </div>
        </div>
        <div>
          <h3>메신저 (2:1로 잘림)</h3>
          <div className={s.chat}>{thumb}<div><b>{title}</b><p>{st.description}</p><small>{host}</small></div></div>
        </div>
        <div>
          <h3>SNS 카드</h3>
          <div className={s.social}>{thumb}<div><small>{host}</small><b>{title}</b></div></div>
        </div>
        <p className={s.note}>실제 모습은 서비스와 기기에 따라 조금씩 다릅니다. 검색 엔진은 제목과 설명을 다른 문장으로 바꿔 보여 주기도 합니다.</p>
      </section>
    </ToolLayout>
  );
}

function decode(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}
