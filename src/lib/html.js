/** HTML과 XML에 안전하게 넣을 수 있게 바꿉니다. */
export const escapeHtml = (t) =>
  String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** script 태그 안에 넣어도 태그가 끊기지 않는 JSON */
export const jsonForScript = (data, space) => JSON.stringify(data, null, space).replace(/</g, '\\u003c');

/** [[질문, 답]] → FAQPage 구조화 데이터 */
export const faqSchema = (faq) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
