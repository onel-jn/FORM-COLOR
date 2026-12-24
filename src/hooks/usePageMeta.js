import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPage } from '../data/seo.js';

const put = (selector, attr, value) => document.querySelector(selector)?.setAttribute(attr, value);

/** 화면을 옮길 때 제목, 설명, 대표 주소를 새 페이지에 맞춥니다. 첫 HTML에는 빌드할 때 이미 들어 있습니다. */
export function usePageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = getPage(pathname);
    document.title = page.title;
    put('meta[name="description"]', 'content', page.description);
    put('meta[property="og:title"]', 'content', page.title);
    put('meta[property="og:description"]', 'content', page.description);
    const site = document.querySelector('meta[name="site-url"]')?.content;
    if (site && page.path) {
      const url = page.path === '/' ? `${site}/` : site + page.path;
      put('link[rel="canonical"]', 'href', url);
      put('meta[property="og:url"]', 'content', url);
    }
  }, [pathname]);
}
