import { Link } from 'react-router-dom';
import s from './layout.module.css';

export default function Logo() {
  return (
    <Link to="/" className={s.logo}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d="M2 2h10v20H2z" fill="var(--primary)" />
        <path d="M12 2a10 10 0 0 1 0 20z" fill="var(--accent)" />
      </svg>
      FORM &amp; COLOR
    </Link>
  );
}
