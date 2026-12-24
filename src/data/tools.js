// 도구와 카테고리 정보는 모두 이 파일에서 관리합니다.
// 새 도구를 추가할 때: 여기에 항목을 넣고 src/tools/index.js에 화면을 연결하세요.

export const CATEGORIES = [
  { id: 'color', name: 'Color', description: '팔레트, 그라데이션, 명도 대비' },
  { id: 'css', name: 'CSS', description: '바로 붙여 넣는 스타일 코드' },
  { id: 'typography', name: 'Typography', description: '폰트 조합과 글자 크기' },
  { id: 'layout', name: 'Layout', description: '간격, 배치, 시안 이미지' },
  { id: 'effects', name: 'Effects', description: '그림자, 유리 질감, 움직임' },
  { id: 'seo', name: 'SEO', description: '공유 이미지, 파비콘, FAQ' },
];

export const TOOLS = [
  {
    id: 'color-palette',
    name: 'Color Palette Generator',
    ko: '색상 팔레트 만들기',
    description: '메인 컬러 하나로 어울리는 다섯 가지 색을 만듭니다.',
    categories: ['color'],
    keywords: '색상 팔레트 배색 조합 보색 hex rgb hsl 컬러',
  },
  {
    id: 'gradient-studio',
    name: 'Gradient Studio',
    ko: 'CSS 그라데이션 만들기',
    description: 'Linear, Radial, Conic 그라데이션을 만들고 CSS로 복사합니다.',
    categories: ['color', 'css'],
    keywords: '그라데이션 그라디언트 배경 linear radial conic',
  },
  {
    id: 'font-pairing',
    name: 'Font Pairing Studio',
    ko: '폰트 조합 미리보기',
    description: '제목과 본문 폰트의 조합을 실제 문장으로 비교합니다.',
    categories: ['typography'],
    keywords: '폰트 글꼴 서체 조합 구글 google fonts 한글',
  },
  {
    id: 'box-shadow',
    name: 'Box Shadow Generator',
    ko: 'CSS 그림자 만들기',
    description: '여러 겹의 그림자를 쌓아 자연스러운 깊이를 만듭니다.',
    categories: ['effects', 'css'],
    keywords: '그림자 섀도우 쉐도우 inset 레이어 elevation',
  },
  {
    id: 'type-scale',
    name: 'Typography Scale Generator',
    ko: '글자 크기 체계 만들기',
    description: '기준 크기와 비율로 제목부터 캡션까지 크기 체계를 정합니다.',
    categories: ['typography'],
    keywords: '타이포그래피 글자 크기 스케일 비율 rem heading',
  },
  {
    id: 'contrast-checker',
    name: 'Contrast Checker',
    ko: '명도 대비 검사기',
    description: '글자와 배경의 명도 대비를 WCAG 기준으로 검사합니다.',
    categories: ['color'],
    keywords: '명도 대비 접근성 wcag aa aaa a11y',
  },
  {
    id: 'button-generator',
    name: 'Button Generator',
    ko: 'CSS 버튼 만들기',
    description: '기본, Hover, Disabled 상태까지 갖춘 버튼을 만듭니다.',
    categories: ['css'],
    keywords: '버튼 hover disabled html cta',
  },
  {
    id: 'glassmorphism',
    name: 'Glassmorphism Generator',
    ko: '글래스모피즘 만들기',
    description: '배경이 은은하게 비치는 유리 질감 카드를 만듭니다.',
    categories: ['effects', 'css'],
    keywords: '글래스모피즘 유리 블러 backdrop-filter blur 투명',
  },
  {
    id: 'border-radius',
    name: 'Border Radius Generator',
    ko: '둥근 모서리 만들기',
    description: '네 모서리를 따로 조절해 비대칭 형태까지 만듭니다.',
    categories: ['css'],
    keywords: '모서리 라운드 둥근 blob 도형',
  },
  {
    id: 'css-animation',
    name: 'CSS Animation Generator',
    ko: 'CSS 애니메이션 만들기',
    description: '움직임을 재생해 보면서 @keyframes 코드를 만듭니다.',
    categories: ['effects', 'css'],
    keywords: '애니메이션 모션 keyframes fade slide bounce rotate 움직임',
  },
  {
    id: 'spacing-calculator',
    name: 'Spacing Calculator',
    ko: '간격 계산기',
    description: '4px, 8px 기반의 간격 체계를 계산하고 변수로 내보냅니다.',
    categories: ['layout'],
    keywords: '간격 여백 스페이싱 padding margin gap rem px 변환',
  },
  {
    id: 'placeholder-image',
    name: 'Placeholder Image Generator',
    ko: '플레이스홀더 이미지 만들기',
    description: '시안에 넣을 임시 이미지를 SVG와 PNG로 만듭니다.',
    categories: ['layout'],
    keywords: '플레이스홀더 임시 더미 이미지 svg png 시안',
  },
  {
    id: 'og-image',
    name: 'OG Image & Meta Generator',
    ko: '공유 썸네일과 메타 태그 만들기',
    description: '링크 공유 썸네일을 디자인하고 메타 태그까지 한 번에 만듭니다.',
    categories: ['seo'],
    keywords: '오픈그래프 og 썸네일 공유 이미지 메타 태그 카카오톡 검색 결과 seo aeo open graph twitter',
  },
  {
    id: 'heading-checker',
    name: 'Heading Structure Checker',
    ko: '제목 구조와 alt 검사기',
    description: 'HTML의 제목 구조, 이미지 alt, 링크 문구를 검사합니다.',
    categories: ['seo'],
    keywords: '제목 헤딩 h1 h2 구조 목차 alt 대체 텍스트 링크 접근성 시맨틱 seo aeo a11y',
  },
  {
    id: 'faq-generator',
    name: 'FAQ Section Generator',
    ko: 'FAQ 섹션과 구조화 데이터 만들기',
    description: 'FAQ 화면의 HTML, CSS와 구조화 데이터를 함께 만듭니다.',
    categories: ['seo', 'css'],
    keywords: '자주 묻는 질문 아코디언 accordion 구조화 데이터 스키마 schema json-ld seo aeo',
  },
  {
    id: 'fluid-type',
    name: 'Fluid Type Calculator',
    ko: '반응형 글자 크기 계산기',
    description: '화면 폭에 따라 자연스럽게 커지는 clamp() 값을 계산합니다.',
    categories: ['typography', 'css'],
    keywords: '반응형 글자 크기 플루이드 clamp vw rem 폰트 사이즈 타이포그래피 responsive',
  },
  {
    id: 'flex-grid',
    name: 'Flexbox & Grid Playground',
    ko: 'CSS 레이아웃 연습장',
    description: '배치를 눈으로 보며 Flexbox와 Grid 코드를 만듭니다.',
    categories: ['layout', 'css'],
    keywords: '플렉스 그리드 레이아웃 정렬 배치 가운데 정렬 벤토 flexbox grid align justify columns 열',
  },
  {
    id: 'favicon-generator',
    name: 'Favicon Generator',
    ko: '파비콘 만들기',
    description: '글자나 로고로 파비콘을 만들고 필요한 파일을 한 번에 받습니다.',
    categories: ['seo'],
    keywords: '파비콘 아이콘 ico 브라우저 탭 앱 아이콘 apple touch icon manifest 로고',
  },
];

export const getTool = (id) => TOOLS.find((t) => t.id === id);
export const getCategory = (id) => CATEGORIES.find((c) => c.id === id);

/** 이름, 설명, 카테고리, 한글 키워드를 모두 검색합니다. 이름이 맞는 도구가 먼저 나옵니다. */
export function searchTools(query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return TOOLS;
  return TOOLS.map((tool) => {
    const name = tool.name.toLowerCase();
    const all = `${name} ${tool.ko} ${tool.description} ${tool.keywords} ${tool.categories.join(' ')}`.toLowerCase();
    if (!words.every((w) => all.includes(w))) return null;
    return { tool, score: words.filter((w) => name.includes(w)).length };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.tool);
}
