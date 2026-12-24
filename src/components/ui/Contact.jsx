import { Mail } from 'lucide-react';
import CopyButton from './CopyButton.jsx';
import s from '../../pages/pages.module.css';

// 주소는 코드에 적지 않고 빌드할 때 환경 변수로 받습니다. 값이 없으면 이 영역은 나타나지 않습니다.
const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();
const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL);
const link = `mailto:${EMAIL}?subject=${encodeURIComponent('[FORM & COLOR] 작업 문의')}`;

export default function Contact() {
  if (!isEmail) return null;
  return (
    <section id="contact" className={s.contact} aria-labelledby="contact-title">
      <h2 id="contact-title">만든 사람과 작업 문의</h2>
      <p>
        FORM &amp; COLOR는 onel-jn이 기획하고 운영합니다. 웹디자인이나 퍼블리싱 작업을 맡기고 싶거나,
        도구에 대한 의견이 있다면 메일로 보내 주세요.
      </p>
      <p>작업 문의라면 만들고 싶은 것, 희망 일정, 예산을 함께 적어 주시면 더 빨리 답할 수 있습니다.</p>
      <p className={s.email}><a href={link}>{EMAIL}</a></p>
      <div className={s.contactActions}>
        <a href={link} className={s.cta}><Mail size={18} strokeWidth={1.75} aria-hidden="true" />메일 보내기</a>
        <CopyButton text={EMAIL} label="메일 주소">주소 복사</CopyButton>
      </div>
    </section>
  );
}
