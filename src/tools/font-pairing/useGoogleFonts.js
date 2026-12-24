import { useEffect, useState } from 'react';
import { googleUrl } from './fonts.js';

/** 선택한 폰트를 불러오고 상태를 알려 줍니다: 'ready' | 'loading' | 'fallback' */
export function useGoogleFonts(uses) {
  const url = googleUrl(uses);
  const [state, setState] = useState({ url: null, status: 'ready' });

  useEffect(() => {
    if (!url) return undefined;
    let alive = true;
    const done = (status) => alive && setState({ url, status });
    let link = document.querySelector(`link[data-font-url="${CSS.escape(url)}"]`);
    const loaded = () =>
      Promise.all(
        uses.filter((u) => url.includes(u.name.replace(/ /g, '+'))).map((u) => document.fonts.load(`${u.weight} 16px '${u.name}'`, 'Aa가')),
      ).then((r) => done(r.every((faces) => faces.length) ? 'ready' : 'fallback'), () => done('fallback'));

    if (link?.sheet) {
      loaded();
    } else {
      if (!link) {
        link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.dataset.fontUrl = url;
        document.head.append(link);
      }
      link.addEventListener('load', loaded);
      link.addEventListener('error', () => {
        link.remove(); // 다음에 다시 시도할 수 있게 지웁니다.
        done('fallback');
      });
    }
    const timer = setTimeout(() => setState((s) => (alive && s.url !== url ? { url, status: 'fallback' } : s)), 6000);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // url이 uses의 내용을 모두 담고 있습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  if (!url) return 'ready';
  return state.url === url ? state.status : 'loading';
}
