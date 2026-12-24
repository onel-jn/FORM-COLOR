import { Mail } from 'lucide-react';
import { useApp } from '../../hooks/AppContext.jsx';
import { copyText } from '../../lib/clipboard.js';
import CopyButton from './CopyButton.jsx';
import s from '../../pages/pages.module.css';

// 주소는 코드에 적지 않고 빌드할 때 환경 변수로 받습니다. 값이 없으면 이 영역은 나타나지 않습니다.
const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();
const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL);
const SUBJECT = encodeURIComponent('[FORM & COLOR] 작업 문의');
const APP_LINK = `mailto:${EMAIL}?subject=${SUBJECT}`;
const GMAIL_LINK = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${SUBJECT}`;

export default function Contact() {
  const { notify } = useApp();
  if (!isEmail) return null;
  // 기본 메일 앱이 없으면 mailto 링크는 아무 반응이 없습니다. 그때도 쓸 수 있게 주소를 함께 복사합니다.
  const openApp = async () => {
    if (await copyText(EMAIL)) notify('메일 주소를 복사했습니다. 메일 앱이 열리지 않으면 붙여 넣어 주세요.');
  };
  return (
    <section id="contact" className={s.contact} aria-labelledby="contact-title">
      <h2 id="contact-title">만든 사람과 작업 문의</h2>
      <p>
        FORM &amp; COLOR는 onel-jn이 기획하고 운영합니다. 웹디자인이나 퍼블리싱 작업을 맡기고 싶거나,
        도구에 대한 의견이 있다면 메일로 보내 주세요.
      </p>
      <p>작업 문의라면 만들고 싶은 것, 희망 일정, 예산을 함께 적어 주시면 더 빨리 답할 수 있습니다.</p>
      <p className={s.email}><a href={APP_LINK} onClick={openApp}>{EMAIL}</a></p>
      <div className={s.contactActions}>
        <a href={GMAIL_LINK} target="_blank" rel="noreferrer" className={s.cta}>
          <Mail size={18} strokeWidth={1.75} aria-hidden="true" />Gmail로 쓰기
        </a>
        <a href={APP_LINK} onClick={openApp} className={s.ctaPlain}>메일 앱으로 열기</a>
        <CopyButton text={EMAIL} label="메일 주소">주소 복사</CopyButton>
      </div>
    </section>
  );
}
