import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Menu, Search, Star, X } from 'lucide-react';
import { CATEGORIES } from '../../data/tools.js';
import { useApp } from '../../hooks/AppContext.jsx';
import Logo from './Logo.jsx';
import s from './layout.module.css';

const NAV = [
  { to: '/#tools', label: 'All Tools', id: null },
  ...CATEGORIES.filter((c) => c.id !== 'effects').map((c) => ({
    to: `/?category=${c.id}#tools`, label: c.name, id: c.id,
  })),
];

export default function Header() {
  const { favorites, setSearchOpen } = useApp();
  const [open, setOpen] = useState(false);
  const { pathname, hash, key } = useLocation();
  const [params] = useSearchParams();
  const category = params.get('category');

  useEffect(() => setOpen(false), [key]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isCurrent = (id) => pathname === '/' && hash === '#tools' && category === id;

  return (
    <header className={s.header}>
      <div className={s.headerInner}>
        <Logo />
        <nav id="site-nav" aria-label="주 메뉴" className={s.nav} data-open={open}>
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} aria-current={isCurrent(n.id) ? 'true' : undefined}>
              {n.label}
            </Link>
          ))}
          <Link to="/about" className={s.navAbout}>About</Link>
        </nav>
        <div className={s.actions}>
          <button type="button" className={s.iconBtn} aria-label="도구 검색" title="도구 검색 (Ctrl/⌘ K)" onClick={() => setSearchOpen(true)}>
            <Search size={20} strokeWidth={1.75} />
          </button>
          <Link
            to="/?category=favorites#tools"
            className={s.iconBtn}
            aria-label={`즐겨찾기 ${favorites.length}개 보기`}
            title="즐겨찾기"
          >
            <Star size={20} strokeWidth={1.75} fill={favorites.length ? 'var(--accent)' : 'none'} />
            {favorites.length > 0 && <span className={s.badge}>{favorites.length}</span>}
          </Link>
          <Link to="/about" className={s.about} aria-current={pathname === '/about' ? 'page' : undefined}>About</Link>
          <button
            type="button"
            className={`${s.iconBtn} ${s.menuBtn}`}
            aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </header>
  );
}
