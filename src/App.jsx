import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import SearchDialog from './components/ui/SearchDialog.jsx';
import Toast from './components/ui/Toast.jsx';
import About from './pages/About.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';
import ToolPage from './pages/ToolPage.jsx';

/** 페이지를 옮기면 맨 위로, #tools 같은 주소면 그 위치로 이동합니다. */
function useScrollOnNavigate(mainRef) {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const previous = useRef(pathname);
  useEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: changed ? 'instant' : 'smooth' });
    } else if (changed && type !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (changed) mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash, key, type, mainRef]);
}

export default function App() {
  const main = useRef();
  useScrollOnNavigate(main);
  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); main.current.focus(); }}>
        본문으로 건너뛰기
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools/:toolId" element={<ToolPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <SearchDialog />
      <Toast />
    </>
  );
}
