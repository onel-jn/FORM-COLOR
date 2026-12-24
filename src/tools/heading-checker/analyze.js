const VAGUE = new Set(['여기', '여기를 클릭', '클릭', '더보기', '더 보기', '자세히', '자세히 보기', '바로가기', '링크', 'click here', 'here', 'read more', 'more', 'learn more', 'link', 'details']);
export const EMPTY = { outline: [], issues: [], counts: { headings: 0, images: 0, links: 0 } };

const squash = (t) => (t ?? '').replace(/\s+/g, ' ').trim();
const short = (t, n = 60) => ([...t].length > n ? `${[...t].slice(0, n).join('')}…` : t);

/** 스크린 리더가 읽을 이름: aria-label, 글자, 안쪽 이미지의 alt 순서 */
function nameOf(el) {
  const label = squash(el.getAttribute('aria-label'));
  if (label) return label;
  const alts = [...el.querySelectorAll('img[alt]')].map((i) => i.alt).join(' ');
  const titles = [...el.querySelectorAll('svg title')].map((i) => i.textContent).join(' ');
  return squash(`${el.textContent} ${alts} ${el.querySelector('svg title') ? titles : ''}`);
}

/** HTML 문자열을 검사합니다. DOMParser는 스크립트를 실행하거나 이미지를 불러오지 않습니다. */
export function analyze(html) {
  if (typeof DOMParser === 'undefined' || !html.trim()) return EMPTY;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, template, noscript').forEach((x) => x.remove());
  const issues = [];
  const add = (level, title, fix, where) => issues.push({ level, title, fix, where });

  const outline = [...doc.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].map((el) => ({
    level: Math.min(6, Math.max(1, Number(el.getAttribute('aria-level')) || Number(el.tagName[1]) || 2)),
    text: nameOf(el),
    problem: null,
  }));
  const h1 = outline.filter((x) => x.level === 1);
  if (!outline.length) add('error', '제목 태그가 없습니다', '페이지 주제를 H1으로, 각 구역의 제목을 H2로 표시하세요.');
  else if (!h1.length) add('error', 'H1이 없습니다', '이 페이지가 무엇인지 알려 주는 제목 하나를 H1으로 바꾸세요.');
  if (h1.length > 1) {
    h1.slice(1).forEach((x) => { x.problem = 'H1 중복'; });
    add('warn', `H1이 ${h1.length}개입니다`, '페이지 주제 하나만 H1으로 두고 나머지는 H2로 낮추는 것을 권합니다.', h1.map((x) => short(x.text, 24)).join(' / '));
  }
  outline.forEach((x, i) => {
    if (!x.text) {
      x.problem = '빈 제목';
      add('error', `비어 있는 H${x.level}이 있습니다`, '제목 문구를 넣거나 태그를 지우세요. 여백이 필요하면 CSS를 쓰세요.');
    }
    const prev = outline[i - 1];
    if (prev && x.level > prev.level + 1) {
      x.problem ??= '단계 건너뜀';
      add('warn', `H${prev.level} 다음에 H${x.level}이 나옵니다`, `H${prev.level + 1}로 바꾸세요. 글자 크기는 태그가 아니라 CSS로 정하면 됩니다.`, short(x.text));
    }
  });

  const images = [...doc.querySelectorAll('img')];
  images.forEach((img) => {
    if (img.getAttribute('role') === 'presentation' || img.getAttribute('aria-hidden') === 'true') return;
    const src = short(img.getAttribute('src')?.startsWith('data:') ? 'data: 이미지' : img.getAttribute('src') || '(src 없음)');
    if (!img.hasAttribute('alt')) add('error', '이미지에 alt가 없습니다', '이미지가 전하는 내용을 적으세요. 장식용이면 alt=""로 비워 두세요.', src);
    else if (/\.(jpe?g|png|gif|webp|svg|avif)$/i.test(img.alt.trim())) add('warn', 'alt에 파일 이름이 들어 있습니다', '파일 이름 대신 이미지에 담긴 내용을 적으세요.', img.alt);
  });

  const links = [...doc.querySelectorAll('a[href]')];
  links.forEach((a) => {
    const name = nameOf(a);
    const where = short(a.getAttribute('href') || '(빈 주소)');
    if (!name) add('error', '이름이 없는 링크가 있습니다', '링크 문구를 넣으세요. 아이콘만 쓴다면 aria-label로 이름을 붙이세요.', where);
    else if (VAGUE.has(name.toLowerCase().replace(/[.…>→»\s]+$/u, ''))) add('warn', `링크 문구가 모호합니다: “${name}”`, '‘요금제 비교 보기’처럼 어디로 가는지 드러나게 바꾸세요.', where);
  });

  if (/<(html|head|!doctype)[\s>]/i.test(html)) {
    if (!squash(doc.title)) add('error', '페이지 제목(title)이 없습니다', 'head 안에 페이지마다 다른 title을 넣으세요.');
    if (!squash(doc.querySelector('meta[name="description" i]')?.getAttribute('content'))) add('warn', '설명(meta description)이 없습니다', '페이지 내용을 한두 문장으로 요약해 넣으세요.');
    if (!doc.documentElement.getAttribute('lang')) add('warn', 'html에 lang이 없습니다', '한국어 페이지라면 <html lang="ko">로 쓰세요.');
    if (!doc.querySelector('main, [role="main"]')) add('warn', 'main 영역이 없습니다', '본문을 <main>으로 감싸면 메뉴와 본문이 구분됩니다.');
  }
  issues.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
  return { outline, issues, counts: { headings: outline.length, images: images.length, links: links.length } };
}

export function report({ outline, issues, counts }) {
  const errors = issues.filter((i) => i.level === 'error').length;
  return [
    '# 제목 구조 검사 결과', '',
    `제목 ${counts.headings}개, 이미지 ${counts.images}개, 링크 ${counts.links}개`,
    `꼭 고칠 점 ${errors}개, 확인할 점 ${issues.length - errors}개`, '',
    '## 구조', ...(outline.length ? outline.map((x) => `${'  '.repeat(x.level - 1)}- H${x.level} ${x.text || '(비어 있음)'}${x.problem ? ` [${x.problem}]` : ''}`) : ['- 제목 없음']), '',
    '## 고칠 점', ...(issues.length ? issues.map((i) => `- [${i.level === 'error' ? '필수' : '확인'}] ${i.title}${i.where ? ` (${i.where})` : ''}\n  ${i.fix}`) : ['- 발견한 문제가 없습니다.']),
  ].join('\n');
}
