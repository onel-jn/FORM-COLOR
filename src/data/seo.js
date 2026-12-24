// 페이지별 제목, 설명, 구조화 데이터. 빌드할 때의 HTML과 화면 이동 중의 <head>가 함께 씁니다.
import { faqSchema } from '../lib/html.js';
import { GUIDES, HOME_FAQ } from './guides.js';
import { TOOLS, getTool } from './tools.js';

export const SITE_NAME = 'FORM & COLOR';

const PAGES = {
  '/': {
    title: `${SITE_NAME} | 무료 웹디자인 도구 모음`,
    description: `색상 팔레트, 그라데이션, 그림자, 명도 대비, 타이포그래피, 공유 이미지까지. 웹디자이너와 퍼블리셔를 위한 무료 도구 ${TOOLS.length}가지를 가입 없이 바로 쓰세요.`,
    image: 'home',
  },
  '/about': { title: `About | ${SITE_NAME}`, description: '웹디자인과 퍼블리싱에서 반복되는 작업을 한곳에 모은 무료 도구 모음, FORM & COLOR를 소개합니다.', image: 'home' },
  '/privacy': { title: `Privacy Policy | ${SITE_NAME}`, description: 'FORM & COLOR가 브라우저에 저장하는 정보와 외부 서비스 연결을 안내합니다.', image: 'home' },
};

export const ROUTES = [...Object.keys(PAGES), ...TOOLS.map((t) => `/tools/${t.id}`)];

export function getPage(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (PAGES[clean]) return { path: clean, ...PAGES[clean] };
  const tool = clean.startsWith('/tools/') && getTool(clean.slice(7));
  if (!tool) return { path: null, title: `페이지를 찾을 수 없음 | ${SITE_NAME}`, description: '주소가 바뀌었거나 잘못 입력되었습니다.', image: 'home' };
  return {
    path: clean,
    tool,
    title: `${tool.name} - ${tool.ko} | ${SITE_NAME}`,
    description: `${tool.description} 가입 없이 무료로 쓰고 결과를 바로 복사하세요.`,
    image: tool.id,
  };
}

/** siteUrl은 끝에 /가 없는 전체 주소 */
export const pageUrl = (siteUrl, path) => (path === '/' ? `${siteUrl}/` : `${siteUrl}${path}`);

export function pageSchema(page, siteUrl) {
  const site = { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: SITE_NAME, url: `${siteUrl}/`, inLanguage: 'ko' };
  if (page.path === '/') {
    const list = {
      '@type': 'ItemList',
      name: '웹디자인 도구',
      itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: pageUrl(siteUrl, `/tools/${t.id}`) })),
    };
    return { '@context': 'https://schema.org', '@graph': [site, list, faqSchema(HOME_FAQ)] };
  }
  if (!page.tool) return { '@context': 'https://schema.org', '@graph': [site] };
  const url = pageUrl(siteUrl, page.path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      site,
      {
        '@type': 'WebApplication',
        name: page.tool.name,
        alternateName: page.tool.ko,
        description: GUIDES[page.tool.id].intro,
        url,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any',
        browserRequirements: 'JavaScript가 켜진 최신 브라우저',
        inLanguage: 'ko',
        isPartOf: { '@id': `${siteUrl}/#website` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: page.tool.name, item: url },
        ],
      },
      faqSchema(GUIDES[page.tool.id].faq),
    ],
  };
}
