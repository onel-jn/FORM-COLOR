import { useEffect, useRef, useState } from 'react';
import { ImageUp } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Select, Slider } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { pick, randInt } from '../../lib/random.js';
import { toReact } from '../button-generator/button.js';
import { SCENES, glassCss, glassRules } from './glass.js';
import s from './glass.module.css';

const DEFAULTS = {
  color: '#FFFFFF', opacity: 26, blur: 16, borderColor: '#FFFFFF', borderOpacity: 55, borderWidth: 1, radius: 16,
  shadow: 36, shadowColor: '#34332F', shadowOpacity: 18, scene: 'shapes', solid: '#B59A7A',
};
const PRESETS = [
  { name: '기본', value: {} },
  { name: '맑은 유리', value: { opacity: 10, blur: 6, borderOpacity: 40 } },
  { name: '서리 유리', value: { opacity: 48, blur: 30, borderOpacity: 70 } },
  { name: '어두운 유리', value: { color: '#1F1E1C', opacity: 42, blur: 18, borderOpacity: 18 } },
  { name: '웜 틴트', value: { color: '#E9C9A0', opacity: 32, blur: 20, borderColor: '#FFF1DC', borderOpacity: 60 } },
];

export default function Glassmorphism() {
  const [st, set, reset, share] = useToolState('glassmorphism', DEFAULTS);
  const [photo, setPhoto] = useState(null);
  const file = useRef();
  const { notify } = useApp();

  // 실행 취소로 사진을 되살릴 수 있게, 주소는 화면을 떠날 때 한꺼번에 해제합니다.
  const urls = useRef([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  // 올린 이미지는 저장하지 않으므로, 다시 열었을 때는 기본 장면을 보여 줍니다.
  const scene = st.scene === 'photo' && !photo ? 'shapes' : st.scene;
  const background =
    scene === 'photo' ? `center / cover url("${photo}")`
    : scene === 'solid' ? st.solid
    : SCENES.find((x) => x.value === scene)?.css ?? SCENES[0].css;

  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      urls.current.push(url);
      setPhoto(url);
      set({ scene: 'photo' });
    } catch {
      URL.revokeObjectURL(url);
      notify('이미지를 열 수 없습니다. JPG, PNG, WebP 파일을 골라 주세요.', 'error');
    }
  };

  const dark = st.color === '#1F1E1C';

  return (
    <ToolLayout
      toolId="glassmorphism"
      share={share}
      pin
      extras={[[photo, setPhoto]]}
      onReset={() => { reset(); setPhoto(null); }}
      onRandom={() => set({
        color: pick(['#FFFFFF', '#FFFFFF', '#F7E9D2', '#DCE8EC', '#1F1E1C']), opacity: randInt(8, 50), blur: randInt(4, 32),
        borderOpacity: randInt(15, 75), radius: randInt(0, 40), shadow: randInt(0, 70),
        ...(scene === 'photo' ? {} : { scene: pick(SCENES).value }),
      })}
      controls={
        <>
          <Presets
            items={PRESETS}
            isActive={(p) => ['color', 'opacity', 'blur', 'borderColor', 'borderOpacity'].every((k) => st[k] === (p.value[k] ?? DEFAULTS[k]))}
            onSelect={(p) => set((x) => ({ ...DEFAULTS, ...p.value, scene: x.scene, solid: x.solid }))}
          />
          <Group title="유리">
            <ColorField label="Background Color" value={st.color} onChange={(color) => set({ color })} />
            <Slider label="Background Opacity" unit="%" value={st.opacity} onChange={(opacity) => set({ opacity })} hint="낮을수록 뒤 배경이 더 많이 비칩니다." />
            <Slider label="Blur" max={60} value={st.blur} onChange={(blur) => set({ blur })} hint="뒤 배경을 흐리게 만드는 정도입니다." />
            <Slider label="Border Radius" max={80} value={st.radius} onChange={(radius) => set({ radius })} />
          </Group>
          <Group title="Border">
            <ColorField label="Border Color" value={st.borderColor} onChange={(borderColor) => set({ borderColor })} />
            <Slider label="Border Opacity" unit="%" value={st.borderOpacity} onChange={(borderOpacity) => set({ borderOpacity })} />
            <Slider label="두께" max={6} value={st.borderWidth} onChange={(borderWidth) => set({ borderWidth })} />
          </Group>
          <Group title="Shadow">
            <Slider label="크기" value={st.shadow} onChange={(shadow) => set({ shadow })} />
            <ColorField label="색상" value={st.shadowColor} onChange={(shadowColor) => set({ shadowColor })} />
            <Slider label="Opacity" unit="%" value={st.shadowOpacity} onChange={(shadowOpacity) => set({ shadowOpacity })} />
          </Group>
          <Group title="미리보기 배경" hint="배경은 코드에 들어가지 않습니다. 올린 이미지는 이 브라우저 밖으로 나가지 않습니다.">
            <Select
              label="배경" value={scene} onChange={(v) => set({ scene: v })}
              options={[...SCENES, { value: 'solid', label: '단색' }, ...(photo ? [{ value: 'photo', label: '내 이미지' }] : [])]}
            />
            {scene === 'solid' && <ColorField label="단색 배경" value={st.solid} onChange={(solid) => set({ solid })} />}
            <input ref={file} type="file" accept="image/*" hidden onChange={onFile} data-testid="file" />
            <Button icon={ImageUp} onClick={() => file.current.click()}>내 이미지로 바꾸기</Button>
          </Group>
        </>
      }
      preview={
        <div className={s.stage} style={{ background }}>
          <div className={s.card} data-testid="result" style={{ ...toReact(glassRules(st)), WebkitBackdropFilter: `blur(${st.blur}px)`, color: dark ? '#FFFFFF' : '#34332F' }}>
            <h3>Glass card</h3>
            <p>유리 질감은 색과 형태가 있는 배경 위에서 가장 잘 드러납니다.</p>
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: glassCss(st) }]}
    />
  );
}
