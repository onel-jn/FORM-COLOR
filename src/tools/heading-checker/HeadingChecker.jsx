import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { CircleAlert, FileUp, Info } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { Group, Presets, TextField } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useApp } from '../../hooks/AppContext.jsx';
import { EMPTY, analyze, report } from './analyze.js';
import s from './heading.module.css';

const BEFORE = `<h1>봄 신상품</h1>
<h4>린넨 셔츠</h4>
<img src="/img/shirt-01.jpg">
<p>가볍고 시원한 린넨 셔츠입니다. <a href="/shirt">더보기</a></p>

<h1>이번 주 인기 상품</h1>
<h2></h2>
<img src="/img/bag.jpg" alt="bag.jpg">
<a href="/cart"><svg width="20" height="20"></svg></a>`;
const AFTER = `<h1>봄 신상품</h1>
<h2>린넨 셔츠</h2>
<img src="/img/shirt-01.jpg" alt="베이지색 린넨 셔츠를 입은 모델의 상반신">
<p>가볍고 시원한 린넨 셔츠입니다. <a href="/shirt">린넨 셔츠 자세히 보기</a></p>

<h2>이번 주 인기 상품</h2>
<h3>캔버스 가방</h3>
<img src="/img/bag.jpg" alt="어깨끈이 긴 아이보리색 캔버스 가방">
<a href="/cart" aria-label="장바구니"><svg width="20" height="20"></svg></a>`;
const EXAMPLES = [{ name: '고칠 점이 있는 예시', html: BEFORE }, { name: '고친 예시', html: AFTER }];
const MAX = 2_000_000;

export default function HeadingChecker() {
  const [html, setHtml] = useState(BEFORE);
  const [ready, setReady] = useState(false);
  const deferred = useDeferredValue(html);
  const file = useRef();
  const { notify } = useApp();
  useEffect(() => setReady(true), []);
  const result = useMemo(() => (ready ? analyze(deferred) : EMPTY), [deferred, ready]);
  const { outline, issues, counts } = result;
  const errors = issues.filter((i) => i.level === 'error').length;

  const update = (text) => {
    if (text.length > MAX) notify('HTML이 너무 큽니다. 2MB 이하로 나눠서 넣어 주세요.', 'error');
    else setHtml(text);
  };
  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) update(await f.text());
  };

  return (
    <ToolLayout
      toolId="heading-checker"
      extras={[[html, setHtml]]}
      onReset={() => setHtml(BEFORE)}
      controls={
        <>
          <Group title="HTML" hint="페이지 전체나 일부만 넣어도 됩니다. 입력한 내용은 저장하거나 전송하지 않습니다.">
            <div className={s.input}>
              <TextField label="검사할 HTML" multiline rows={16} spellCheck="false" value={html} onChange={update} placeholder="<h1>페이지 제목</h1>" />
            </div>
            <input ref={file} type="file" accept=".html,.htm,text/html" hidden onChange={onFile} data-testid="file" />
            <Button icon={FileUp} onClick={() => file.current.click()}>HTML 파일 열기</Button>
          </Group>
          <Presets title="예시" items={EXAMPLES} isActive={(p) => p.html === html} onSelect={(p) => setHtml(p.html)} />
          <Group title="HTML 가져오는 방법">
            <p className={s.tip}>브라우저에서 페이지를 열고 F12를 누른 뒤, Elements 탭의 &lt;html&gt;을 마우스 오른쪽 버튼으로 눌러 Copy &gt; Copy outerHTML을 고르세요.</p>
          </Group>
        </>
      }
      previewLabel="검사 결과"
      preview={
        <div className={s.stage}>
          <p className={s.summary} role="status" data-testid="summary">
            {!html.trim() ? 'HTML을 넣으면 결과가 여기에 나옵니다.'
              : issues.length ? <><b>꼭 고칠 점 {errors}개</b><b>확인할 점 {issues.length - errors}개</b></>
              : <b>발견한 문제가 없습니다</b>}
            <span>제목 {counts.headings}개, 이미지 {counts.images}개, 링크 {counts.links}개</span>
          </p>
          <section>
            <h3>제목 구조</h3>
            {outline.length ? (
              <ol className={s.outline}>
                {outline.map((x, i) => (
                  <li key={i} style={{ '--level': x.level - 1 }} data-problem={!!x.problem} data-testid="outline-row">
                    <span className={s.tag}>H{x.level}</span>
                    <span className={s.text}>{x.text || '(비어 있음)'}</span>
                    {x.problem && <span className={s.flag}>{x.problem}</span>}
                  </li>
                ))}
              </ol>
            ) : <p className={s.none}>제목 태그가 없습니다.</p>}
          </section>
          {issues.length > 0 && (
            <section>
              <h3>고칠 점</h3>
              <ul className={s.issues}>
                {issues.map((x, i) => (
                  <li key={i} data-level={x.level} data-testid="issue">
                    {x.level === 'error' ? <CircleAlert size={19} strokeWidth={1.75} aria-label="꼭 고칠 점" /> : <Info size={19} strokeWidth={1.75} aria-label="확인할 점" />}
                    <div>
                      <b>{x.title}</b>
                      {x.where && <code>{x.where}</code>}
                      <p>{x.fix}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      }
      code={[{ label: '결과', code: report(result) }]}
    />
  );
}
