import { useEffect } from 'react';

const HOME_DESC = '색상, CSS, 타이포그래피, 레이아웃 작업을 위한 12가지 무료 웹디자인 도구. 가입 없이 브라우저에서 바로 사용하세요.';

export function usePageMeta(title, description = HOME_DESC) {
  useEffect(() => {
    document.title = title ? `${title} | FORM & COLOR` : 'FORM & COLOR | Create Better, Design Smarter.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
