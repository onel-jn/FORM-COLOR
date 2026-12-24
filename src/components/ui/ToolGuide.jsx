import { GUIDES } from '../../data/guides.js';
import Faq from './Faq.jsx';
import s from './guide.module.css';

/** 도구 아래에 놓이는 설명, 사용법, 자주 묻는 질문 */
export default function ToolGuide({ tool }) {
  const guide = GUIDES[tool.id];
  return (
    <div className={s.guide}>
      <section className={s.about}>
        <h2>{`${tool.ko} 사용법`}</h2>
        <p>{guide.intro}</p>
        <ol>{guide.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
      <Faq items={guide.faq} />
    </div>
  );
}
