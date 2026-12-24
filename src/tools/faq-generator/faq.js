import { escapeHtml, faqSchema, jsonForScript } from '../../lib/html.js';

export const MAX_ITEMS = 12;
const filled = (items) => items.map((x) => [x.q.trim(), x.a.trim()]).filter(([q, a]) => q && a);

export function faqHtml({ heading, items, layout, openFirst }) {
  const body = filled(items).map(([q, a], i) => {
    const answer = a.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('\n      ');
    if (layout === 'list') return `  <div class="faq-item">\n    <h3 class="faq-question">${escapeHtml(q)}</h3>\n    <div class="faq-answer">\n      ${answer}\n    </div>\n  </div>`;
    return `  <details class="faq-item"${openFirst && i === 0 ? ' open' : ''}>\n    <summary class="faq-question"><h3>${escapeHtml(q)}</h3></summary>\n    <div class="faq-answer">\n      ${answer}\n    </div>\n  </details>`;
  });
  return `<section class="faq">\n${heading.trim() ? `  <h2 class="faq-title">${escapeHtml(heading.trim())}</h2>\n` : ''}${body.join('\n')}\n</section>`;
}

export function faqCss({ color, bg, border, accent, radius, gap, fontSize, layout }) {
  const joined = gap === 0;
  const css = `.faq {
  color: ${color};
  font-size: ${fontSize}px;
  line-height: 1.7;
}

.faq-title {
  margin: 0 0 0.75em;
  font-size: 1.75em;
  line-height: 1.3;
}

.faq-item {
  margin: 0 0 ${gap}px;
  padding: 0 1.25em;
  border: 1px solid ${border};
  border-radius: ${radius}px;
  background: ${bg};
}
${joined ? `
.faq-item + .faq-item {
  border-top: 0;
}
` : ''}
.faq-question,
.faq-question h3 {
  margin: 0;
  font-size: 1em;
  font-weight: 600;
}

.faq-answer {
  padding: 0 0 1.1em;
}

.faq-answer p {
  margin: 0 0 0.75em;
}

.faq-answer p:last-child {
  margin-bottom: 0;
}
`;
  if (layout === 'list') return `${css}\n.faq-question {\n  padding: 1.1em 0 0.35em;\n  color: ${accent};\n}`;
  return `${css}
.faq-question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  padding: 1em 0;
  list-style: none;
  cursor: pointer;
}

.faq-question::-webkit-details-marker {
  display: none;
}

.faq-question::after {
  content: "+";
  color: ${accent};
  font-size: 1.5em;
  line-height: 1;
}

.faq-item[open] .faq-question::after {
  content: "−";
}

.faq-question:focus-visible {
  outline: 2px solid ${accent};
  outline-offset: 2px;
}`;
}

export const faqJsonLd = ({ items }) =>
  `<script type="application/ld+json">\n${jsonForScript({ '@context': 'https://schema.org', ...faqSchema(filled(items).map(([q, a]) => [q, a.replace(/\s*\n\s*/g, ' ')])) }, 2)}\n</script>`;
