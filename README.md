# FORM & COLOR

**Create Better, Design Smarter.**
웹디자인과 퍼블리싱에 자주 쓰는 12가지 도구를 모은 웹 유틸리티입니다. 가입 없이 브라우저에서 바로 작동합니다.

| 분류 | 도구 |
| --- | --- |
| Color | Color Palette Generator, Gradient Studio, Contrast Checker |
| CSS | Button Generator, Border Radius Generator |
| Typography | Font Pairing Studio, Typography Scale Generator |
| Layout | Spacing Calculator, Placeholder Image Generator |
| Effects | Box Shadow Generator, Glassmorphism Generator, CSS Animation Generator |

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
scripts/        주소별 HTML 생성
```

### 도구 추가하기

1. `src/data/tools.js`와 `src/data/icons.js`에 항목을 추가합니다.
2. `src/tools/<id>/`에 화면을 만듭니다. `ToolLayout`에 `controls`, `preview`, `code`를 넘기면 됩니다.
3. `src/tools/index.js`에 연결합니다.

## 데이터

즐겨찾기, 최근 사용, 도구 설정은 브라우저의 LocalStorage에만 저장합니다. 외부 연결은 Font Pairing Studio가 Google Fonts를 불러올 때 한 곳뿐이며, 실패하면 시스템 폰트로 표시합니다.

## 색상 토큰

기본 6색 외에 작은 글씨용으로 `--text-muted`(#68635A)와 `--accent-strong`(#7F6343)을 추가했습니다. `#8C867C`와 `#B59A7A`는 흰 배경의 작은 글씨로 쓰면 WCAG AA 기준(4.5:1)에 미치지 못하기 때문입니다.
