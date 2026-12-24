import s from './guide.module.css';

export default function Faq({ items, title = '자주 묻는 질문', wide = false, children }) {
  return (
    <section className={s.faq} data-wide={wide} aria-label={title}>
      <div className={s.faqHead}>
        <h2>{title}</h2>
        {children}
      </div>
      <div className={s.faqList}>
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
