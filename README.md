# FORM & COLOR

**Create Better, Design Smarter.**
웹디자인과 퍼블리싱에 자주 쓰는 18가지 도구를 모은 웹 유틸리티입니다. 가입 없이 브라우저에서 바로 작동합니다.

| 분류 | 도구 |
| --- | --- |
| Color | Color Palette Generator, Gradient Studio, Contrast Checker |
| CSS | Button Generator, Border Radius Generator |
| Typography | Font Pairing Studio, Typography Scale Generator, Fluid Type Calculator |
| Layout | Spacing Calculator, Placeholder Image Generator, Flexbox & Grid Playground |
| Effects | Box Shadow Generator, Glassmorphism Generator, CSS Animation Generator |
| SEO | OG Image & Meta Generator, Heading Structure Checker, FAQ Section Generator, Favicon Generator |

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev      # 개발 서버
npm test         # 계산 로직 테스트
npm run build    # dist/ 에 배포용 파일 생성
npm run preview  # 빌드 결과 확인
```

## 배포

**GitHub Pages**: 저장소의 Settings > Pages에서 Source를 **GitHub Actions**로 바꾸세요. 이후 `main`에 올릴 때마다 `.github/workflows/deploy.yml`이 테스트, 빌드, 배포를 합니다. 저장소 이름에 맞는 경로는 자동으로 설정됩니다.

**Vercel**: 저장소를 불러오면 `vercel.json` 설정으로 바로 배포됩니다.

## 구조

```
src/
  data/         도구와 카테고리 목록, 아이콘
  lib/          색상 계산, 복사, 저장, 다운로드
  hooks/        전역 상태(즐겨찾기, 안내 메시지), 도구 설정 저장
  styles/       디자인 토큰과 전역 스타일
  components/
    layout/     Header, Footer, Logo
    home/       히어로, 견본 보드, 도구 카드
    ui/         슬라이더, 컬러 필드, 프리셋, 코드 블록, 도구 화면 틀
  pages/        Home, ToolPage, About, Privacy
  tools/        도구별 폴더 (화면 .jsx + 계산 로직 .js + 스타일)
scripts/        주소별 HTML, sitemap.xml, robots.txt 생성
public/og/      페이지별 공유 썸네일 (1200×630)
```

### 도구 추가하기

1. `src/data/tools.js`, `src/data/icons.js`, `src/data/guides.js`(사용법과 FAQ)에 항목을 추가합니다.
2. `src/tools/<id>/`에 화면을 만듭니다. `ToolLayout`에 `controls`, `preview`, `code`를 넘기면 됩니다.
3. `src/tools/index.js`에 연결합니다.
4. 공유 썸네일을 `public/og/<id>.png`로 넣습니다. 없으면 홈 썸네일을 씁니다.

## SEO

빌드할 때 모든 페이지의 본문을 HTML로 미리 만들고 제목, 설명, 대표 주소, 공유 태그, 구조화 데이터를 넣습니다. 내용은 `src/data/seo.js`와 `src/data/guides.js`에서 고칩니다.

사이트 주소는 GitHub Pages와 Vercel에서 자동으로 정해집니다. 직접 정하려면 빌드할 때 환경 변수 `SITE_URL`을 넣으세요.

`github.io/저장소이름/`처럼 하위 경로에 올리면 검색 엔진이 그 안의 `robots.txt`를 읽지 않습니다. 이때는 Google Search Console과 네이버 서치어드바이저에 `sitemap.xml` 주소를 직접 제출하세요.

## 문의 메일

About 페이지의 문의 영역은 메일 주소를 설정해야 나타납니다. 저장소의 Settings > Secrets and variables > Actions > Variables에서 `CONTACT_EMAIL`을 추가하고 다시 배포하세요. 로컬에서는 `.env.local`에 `VITE_CONTACT_EMAIL`을 넣습니다.

## 데이터

즐겨찾기, 최근 사용, 도구 설정은 브라우저의 LocalStorage에만 저장합니다. 외부 연결은 Font Pairing Studio가 Google Fonts를 불러올 때 한 곳뿐이며, 실패하면 시스템 폰트로 표시합니다.

## 색상 토큰

기본 6색 외에 작은 글씨용으로 `--text-muted`(#68635A)와 `--accent-strong`(#7F6343)을 추가했습니다. `#8C867C`와 `#B59A7A`는 흰 배경의 작은 글씨로 쓰면 WCAG AA 기준(4.5:1)에 미치지 못하기 때문입니다.
