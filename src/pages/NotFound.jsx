import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import s from './pages.module.css';

export default function NotFound() {
  usePageMeta('페이지를 찾을 수 없음');
  return (
    <article className={s.doc}>
      <h1>페이지를 찾을 수 없습니다</h1>
      <p className={s.lead}>주소가 바뀌었거나 잘못 입력되었습니다. 도구 목록에서 다시 찾아보세요.</p>
      <Link to="/#tools" className={s.cta}>모든 도구 보기</Link>
    </article>
  );
}
