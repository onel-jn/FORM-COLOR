import { useState } from 'react';
import CopyButton from './CopyButton.jsx';
import s from './ui.module.css';

const HEX = /(#[0-9a-f]{6}\b)/gi;

/** 색상 코드 앞에 작은 견본을 붙입니다. 견본에는 글자가 없어 직접 선택해 복사해도 안전합니다. */
const withChips = (text) =>
  text.split(HEX).map((part, i) =>
    i % 2 ? (
      <span key={i}>
        <span className={s.chip} style={{ background: part }} aria-hidden="true" />
        {part}
      </span>
    ) : (
      part
    ),
  );

function Line({ text }) {
  const m = text.match(/^(\s*)([\w-]+)(:\s)(.*)$/);
  if (!m) return withChips(text);
  return (
    <>
      {m[1]}
      <span className={s.prop}>{m[2]}</span>
      {m[3]}
      {withChips(m[4])}
    </>
  );
}

/** tabs: [{ label, code }]. 탭이 하나면 이름만 보여 줍니다. */
export default function CodeBlock({ tabs }) {
  const [index, setIndex] = useState(0);
  const tab = tabs[Math.min(index, tabs.length - 1)];
  return (
    <section className={s.code} aria-label="생성된 코드">
      <div className={s.codeBar}>
        {tabs.length > 1 ? (
          <div className={s.codeTabs}>
            {tabs.map((t, i) => (
              <button key={t.label} type="button" aria-pressed={t === tab} onClick={() => setIndex(i)}>
                {t.label}
              </button>
            ))}
          </div>
        ) : (
          <h2 className={s.codeTitle}>{tab.label}</h2>
        )}
        <CopyButton variant="onDark" size="small" text={tab.code} label={tab.label}>
          Copy {tab.label}
        </CopyButton>
      </div>
      <pre tabIndex={0} aria-label={`${tab.label} 코드`} data-testid="code">
        <code>
          {tab.code.split('\n').map((line, i, all) => (
            <span key={i}>
              <Line text={line} />
              {i < all.length - 1 && '\n'}
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}
