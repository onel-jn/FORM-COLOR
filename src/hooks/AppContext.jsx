import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getTool } from '../data/tools.js';
import { copyText } from '../lib/clipboard.js';
import { clearAll, load, save } from '../lib/storage.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const validIds = (value) =>
  Array.isArray(value) ? [...new Set(value)].filter((id) => getTool(id)) : [];

/** 즐겨찾기, 최근 사용, 안내 메시지처럼 모든 화면이 함께 쓰는 상태 */
export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState(() => validIds(load('favorites', [])));
  const [recents, setRecents] = useState(() => validIds(load('recents', [])));
  const [toast, setToast] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const timer = useRef();

  useEffect(() => save('favorites', favorites), [favorites]);
  useEffect(() => save('recents', recents), [recents]);

  /** action({ label, onClick })을 넘기면 버튼이 붙고, 누를 시간을 주려고 더 오래 보여 줍니다. message가 null이면 버튼이 있는 안내를 닫습니다. */
  const notify = useCallback((message, tone = 'ok', action = null) => {
    if (message === null) {
      setToast((t) => (t?.action ? null : t));
      return;
    }
    clearTimeout(timer.current);
    setToast({ message, tone, action, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), action ? 8000 : 2200);
  }, []);

  const copy = useCallback(
    async (text, label = '코드') => {
      const ok = await copyText(text);
      notify(
        ok ? `${label} 복사 완료` : '복사하지 못했습니다. 코드를 직접 선택해 복사해 주세요.',
        ok ? 'ok' : 'error',
      );
      return ok;
    },
    [notify],
  );

  const toggleFavorite = useCallback(
    (id) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [],
  );
  const addRecent = useCallback(
    (id) => setRecents((r) => [id, ...r.filter((x) => x !== id)].slice(0, 4)),
    [],
  );
  const clearSaved = useCallback(() => {
    clearAll();
    setFavorites([]);
    setRecents([]);
    notify('저장된 데이터를 모두 지웠습니다.');
  }, [notify]);

  const value = useMemo(
    () => ({
      favorites, recents, toast, searchOpen,
      setSearchOpen, notify, copy, toggleFavorite, addRecent, clearSaved,
    }),
    [favorites, recents, toast, searchOpen, notify, copy, toggleFavorite, addRecent, clearSaved],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
