import { useApp } from '../hooks/AppContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import Button from '../components/ui/Button.jsx';
import s from './pages.module.css';

export default function Privacy() {
  usePageMeta();
  const { clearSaved } = useApp();
  return (
    <article className={s.doc}>
      <h1>Privacy Policy</h1>
      <p className={s.lead}>FORM &amp; COLOR는 이름이나 이메일 같은 개인정보를 요구하지 않고, 입력한 값을 서버로 보내지 않습니다.</p>
      <h2>브라우저에 저장하는 정보</h2>
      <p>즐겨찾기, 최근 사용한 도구, 도구별 설정값을 이 브라우저의 LocalStorage에 저장합니다. 이 정보는 기기 밖으로 나가지 않습니다.</p>
      <h2>올린 이미지와 HTML</h2>
      <p>Glassmorphism Generator와 OG Image &amp; Meta Generator에 올린 이미지, Heading Structure Checker에 넣은 HTML은 브라우저 안에서만 처리하고 저장하거나 전송하지 않습니다.</p>
      <h2>공유 링크</h2>
      <p>링크 공유를 누르면 지금 설정과 입력한 문구가 주소 안에 담깁니다. 서버에는 저장하지 않지만 링크를 받은 사람은 내용을 볼 수 있으니, 민감한 문구는 넣지 마세요. 올린 이미지는 링크에 담기지 않습니다.</p>
      <h2>외부 서비스</h2>
      <p>
        Font Pairing Studio를 열면 선택한 폰트를 Google Fonts에서 불러옵니다. 이때 IP 주소와 브라우저 정보가 Google에 전달됩니다.
        다른 도구는 외부 서비스에 연결하지 않습니다. 사이트가 올라간 호스팅 서비스는 자체 정책에 따라 접속 기록을 남길 수 있습니다.
      </p>
      <h2>저장된 데이터 지우기</h2>
      <p>아래 버튼을 누르면 즐겨찾기, 최근 사용, 도구 설정이 모두 지워집니다. 되돌릴 수 없습니다.</p>
      <Button onClick={clearSaved}>저장된 데이터 모두 지우기</Button>
    </article>
  );
}
