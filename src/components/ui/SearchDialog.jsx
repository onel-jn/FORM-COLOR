import { useEffect, useRef } from 'react';
import { useApp } from '../../hooks/AppContext.jsx';
import ToolSearch from './ToolSearch.jsx';
import s from './search.module.css';

/** 어느 화면에서나 Ctrl/⌘ K로 여는 검색 창 */
export default function SearchDialog() {
  const { searchOpen, setSearchOpen } = useApp();
  const ref = useRef();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  useEffect(() => {
    const dialog = ref.current;
    if (searchOpen && !dialog.open) dialog.showModal();
    if (!searchOpen && dialog.open) dialog.close();
  }, [searchOpen]);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label="도구 검색"
      onClose={() => setSearchOpen(false)}
      onClick={(e) => e.target === ref.current && setSearchOpen(false)}
    >
      {searchOpen && <ToolSearch variant="panel" autoFocus onDone={() => setSearchOpen(false)} />}
    </dialog>
  );
}
