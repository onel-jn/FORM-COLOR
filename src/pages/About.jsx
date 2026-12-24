import { Link } from 'react-router-dom';
import Contact from '../components/ui/Contact.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import s from './pages.module.css';

export default function About() {
  usePageMeta();
  return (
    <article className={s.doc}>
      <h1>Create Better, Design Smarter.</h1>
      <p className={s.lead}>
        FORM &amp; COLOR는 웹디자인과 퍼블리싱에서 반복되는 작업을 한곳에 모은 도구 모음입니다.
      </p>
      <h2>이렇게 사용하세요</h2>
      <p>
        도구를 열고 값을 바꾸면 결과가 바로 보입니다. 마음에 들면 코드를 복사해 프로젝트에 붙여 넣으세요.
        설정은 브라우저에 저장되어 다시 열어도 그대로 남아 있습니다.
      </p>
      <h2>누구를 위한 도구인가요</h2>
      <p>웹디자이너, UI/UX 디자이너, 웹퍼블리셔, 프론트엔드 개발자, 그리고 디자인을 처음 배우는 분을 위해 만들었습니다.</p>
      <h2>알아 두면 좋은 점</h2>
      <ul>
        <li>가입이나 로그인 없이 모든 도구를 쓸 수 있습니다.</li>
        <li>색상과 코드 계산은 모두 브라우저 안에서 처리합니다.</li>
        <li>어느 화면에서나 Ctrl K 또는 ⌘ K를 누르면 도구를 검색할 수 있습니다.</li>
      </ul>
      <Link to="/#tools" className={s.cta}>도구 둘러보기</Link>
      <Contact />
    </article>
  );
}
