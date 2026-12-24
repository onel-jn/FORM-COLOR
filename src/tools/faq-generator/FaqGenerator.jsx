import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { ColorField, Group, Presets, Segmented, Slider, TextField, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { contrastRatio } from '../../lib/color.js';
import { MAX_ITEMS, faqCss, faqHtml, faqJsonLd } from './faq.js';
import s from './faq.module.css';

const DEFAULTS = {
  heading: '자주 묻는 질문', layout: 'accordion', openFirst: true,
  items: [
    { q: '제작 기간은 얼마나 걸리나요?', a: '일반적인 5페이지 웹사이트는 4주에서 6주가 걸립니다. 원고와 사진이 준비되어 있으면 더 빨라집니다.' },
    { q: '완성된 뒤에도 수정할 수 있나요?', a: '네, 공개 후 30일 동안 무료로 수정해 드립니다. 이후에는 월 단위 유지보수를 이용할 수 있습니다.' },
    { q: '모바일 화면도 함께 만들어 주나요?', a: '네, 모든 페이지는 휴대폰, 태블릿, PC 화면에 맞춰 만듭니다.' },
  ],
  color: '#34332F', bg: '#FFFFFF', border: '#E8E4DC', accent: '#7F6343', radius: 8, gap: 10, fontSize: 16,
};
const isValid = (st) => st.items.length <= MAX_ITEMS && ['accordion', 'list'].includes(st.layout);
const PRESETS = [
  ['Card', '#34332F', '#FFFFFF', '#E8E4DC', '#7F6343', 8, 10],
  ['Joined', '#34332F', '#FFFFFF', '#CFC8BC', '#34332F', 0, 0],
  ['Night', '#F7F5F0', '#34332F', '#56534C', '#D9B98F', 6, 8],
  ['Sage', '#2F4538', '#EEF2E8', '#CBD5C0', '#4F6B45', 14, 10],
  ['Harbor', '#23395B', '#EDF2F6', '#C9D6DF', '#2F6690', 4, 8],
  ['Clay', '#4A2C1A', '#F8EDE2', '#E6CFB8', '#9C5A2E', 12, 10],
].map(([name, color, bg, border, accent, radius, gap]) => ({
  name, value: { color, bg, border, accent, radius, gap },
  thumb: { width: 64, height: 24, borderRadius: Math.min(radius, 8), border: `1px solid ${border}`, background: `linear-gradient(${accent}, ${accent}) 90% 50% / 7px 2px no-repeat, linear-gradient(${color}, ${color}) 20% 50% / 28px 3px no-repeat, ${bg}` },
}));

export default function FaqGenerator() {
  const [st, set, reset, share] = useToolState('faq-generator', DEFAULTS, isValid);
  const { items } = st;
  const update = (i, patch) => set((p) => ({ items: p.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const move = (i, d) => set((p) => {
    const next = [...p.items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    return { items: next };
  });
  const incomplete = items.filter((x) => !x.q.trim() || !x.a.trim()).length;
  const html = faqHtml(st);
  const css = faqCss(st);

  return (
    <ToolLayout
      toolId="faq-generator"
      share={share}
      onReset={reset}
      controls={
        <>
          <Group
            title={`질문과 답 ${items.length}/${MAX_ITEMS}`}
            action={<Button size="small" icon={Plus} disabled={items.length >= MAX_ITEMS} onClick={() => set((p) => ({ items: [...p.items, { q: '', a: '' }] }))}>질문 추가</Button>}
          >
            <TextField label="섹션 제목" value={st.heading} maxLength={60} onChange={(heading) => set({ heading })} />
            {items.map((x, i) => (
              <div key={i} className={s.item} data-testid="faq-item">
                <div className={s.itemHead}>
                  <b>질문 {i + 1}</b>
                  <button type="button" aria-label={`질문 ${i + 1} 위로`} title="위로" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={17} /></button>
                  <button type="button" aria-label={`질문 ${i + 1} 아래로`} title="아래로" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown size={17} /></button>
                  <button type="button" aria-label={`질문 ${i + 1} 삭제`} title="삭제" disabled={items.length === 1} onClick={() => set((p) => ({ items: p.items.filter((_, j) => j !== i) }))}><Trash2 size={17} strokeWidth={1.75} /></button>
                </div>
                <TextField label={`질문 ${i + 1} 문구`} value={x.q} maxLength={150} placeholder="고객이 실제로 묻는 말로 적으세요" onChange={(q) => update(i, { q })} />
                <TextField label={`답 ${i + 1}`} multiline value={x.a} maxLength={1500} placeholder="첫 문장에 답을 바로 적으세요" onChange={(a) => update(i, { a })} />
              </div>
            ))}
          </Group>
          <Group title="레이아웃">
            <Segmented label="레이아웃" hideLabel value={st.layout} onChange={(layout) => set({ layout })} options={[{ value: 'accordion', label: '펼침형' }, { value: 'list', label: '목록형' }]} />
            {st.layout === 'accordion' && <Toggle label="첫 질문 펼쳐 두기" checked={st.openFirst} onChange={(openFirst) => set({ openFirst })} />}
            <Slider label="글자 크기" min={13} max={22} value={st.fontSize} onChange={(fontSize) => set({ fontSize })} />
            <Slider label="Border Radius" max={32} value={st.radius} onChange={(radius) => set({ radius })} />
            <Slider label="질문 사이 간격" max={40} value={st.gap} onChange={(gap) => set({ gap })} />
          </Group>
          <Presets items={PRESETS} onSelect={(p) => set(p.value)} isActive={(p) => Object.entries(p.value).every(([k, v]) => st[k] === v)} />
          <Group title="색상">
            <ColorField label="글자색" value={st.color} onChange={(color) => set({ color })} />
            <ColorField label="배경색" value={st.bg} onChange={(bg) => set({ bg })} />
            <ColorField label="테두리 색" value={st.border} onChange={(border) => set({ border })} />
            <ColorField label="포인트 색" value={st.accent} onChange={(accent) => set({ accent })} />
          </Group>
        </>
      }
      preview={
        <div className={s.stage}>
          {/* 섹션 제목은 카드 밖에 놓이므로, 밝은 글자색을 쓰면 페이지 배경도 함께 맞춥니다. */}
          <style>{css}</style>
          <div className={s.page} style={{ background: contrastRatio(st.color, '#F7F5F0') < 3 ? st.bg : 'transparent' }} data-testid="result" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      }
      code={[{ label: 'HTML', code: html }, { label: 'CSS', code: css }, { label: 'JSON-LD', code: faqJsonLd(st) }]}
    >
      <div className={s.notes}>
        {incomplete > 0 && <p className={s.warn} role="status">질문이나 답이 비어 있는 {incomplete}개는 결과에서 빠집니다.</p>}
        <p>Google은 2026년 5월부터 FAQ 펼침 목록을 검색 결과에 보여 주지 않습니다. JSON-LD는 질문과 답의 관계를 기계가 읽기 쉽게 알려 주는 용도로 쓰세요. 화면에 보이는 내용과 같아야 합니다.</p>
      </div>
    </ToolLayout>
  );
}
