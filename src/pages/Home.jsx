import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, TOOLS, getCategory, getTool } from '../data/tools.js';
import { TOOL_ICONS } from '../data/icons.js';
import { useApp } from '../hooks/AppContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { HOME_FAQ } from '../data/guides.js';
import Faq from '../components/ui/Faq.jsx';
import Hero from '../components/home/Hero.jsx';
import ToolCard from '../components/home/ToolCard.jsx';
import s from '../components/home/home.module.css';

export default function Home() {
  usePageMeta();
  const { favorites, recents } = useApp();
  const [params, setParams] = useSearchParams();
  const requested = params.get('category');
  const selected = requested === 'favorites' || getCategory(requested) ? requested : 'all';

  const filters = [
    { id: 'all', name: 'All', description: '모든 도구', count: TOOLS.length },
    ...CATEGORIES.map((c) => ({ ...c, count: TOOLS.filter((t) => t.categories.includes(c.id)).length })),
    { id: 'favorites', name: 'Favorites', description: '즐겨찾기한 도구', count: favorites.length },
  ];
  const visible =
    selected === 'all' ? TOOLS
    : selected === 'favorites' ? favorites.map(getTool)
    : TOOLS.filter((t) => t.categories.includes(selected));

  const select = (id) =>
    setParams(id === 'all' ? {} : { category: id }, { replace: true, preventScrollReset: true });

  return (
    <>
      <Hero />
      <section id="tools" className={s.tools} aria-labelledby="tools-title">
        <div className={s.toolsHead}>
          <h2 id="tools-title">All Tools</h2>
          {recents.length > 0 && (
            <div className={s.recents}>
              <h3>최근 사용</h3>
              <ul>
                {recents.map((id) => {
                  const Icon = TOOL_ICONS[id];
                  return (
                    <li key={id}>
                      <Link to={`/tools/${id}`}>
                        <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                        {getTool(id).name.replace(' Generator', '')}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        <div className={s.categories} role="group" aria-label="카테고리로 거르기">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={selected === f.id} onClick={() => select(f.id)}>
              <span className={s.catName}>{f.name} <span>{f.count}</span></span>
              <span className={s.catDesc}>{f.description}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">도구 {visible.length}개 표시 중</p>
        {visible.length ? (
          <ul className={s.grid}>{visible.map((t) => <ToolCard key={t.id} tool={t} />)}</ul>
        ) : (
          <div className={s.emptyFav}>
            <p>아직 즐겨찾기한 도구가 없습니다. 카드의 별을 누르면 여기에 모입니다.</p>
            <button type="button" onClick={() => select('all')}>모든 도구 보기</button>
          </div>
        )}
      </section>
      <div className={s.homeFaq}>
        <Faq items={HOME_FAQ} wide>
          <p>찾는 답이 없으면 <Link to="/about">About 페이지</Link>에서 문의해 주세요.</p>
        </Faq>
      </div>
    </>
  );
}
