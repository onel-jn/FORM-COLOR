import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import s from './layout.module.css';

export const GITHUB_URL = 'https://github.com/onel-jn/FORM-COLOR';

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.footerInner}>
        <div>
          <Logo />
          <p className={s.slogan}>Create Better, Design Smarter.</p>
        </div>
        <nav aria-label="하단 메뉴" className={s.footerNav}>
          <Link to="/about">About</Link>
          <Link to="/#tools">All Tools</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
        </nav>
        <p className={s.copyright}>© {new Date().getFullYear()} FORM &amp; COLOR. All rights reserved.</p>
      </div>
    </footer>
  );
}
