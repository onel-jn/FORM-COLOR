import s from './guide.module.css';

export default function Faq({ items, title = '자주 묻는 질문' }) {
  return (
    <section className={s.faq} aria-label={title}>
      <h2>{title}</h2>
      <div>
        {items.map(([q, a]) => (
          <details key={q}>
            <summary><h3>{q}</h3></summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
