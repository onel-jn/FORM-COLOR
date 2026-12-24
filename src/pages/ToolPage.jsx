import { Suspense, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { TOOLS, getTool } from '../data/tools.js';
import { TOOL_ICONS } from '../data/icons.js';
import { useApp } from '../hooks/AppContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { getToolView } from '../tools/index.js';
import ToolGuide from '../components/ui/ToolGuide.jsx';
import { hasShared } from '../lib/share.js';
import NotFound from './NotFound.jsx';
import s from './pages.module.css';

/** 같은 카테고리의 도구를 먼저, 모자라면 목록의 다음 도구로 채웁니다. */
function related(tool) {
  const start = TOOLS.indexOf(tool);
  const others = [...TOOLS.slice(start + 1), ...TOOLS.slice(0, start)];
  const shares = (t) => t.categories.some((c) => tool.categories.includes(c));
  return [...others.filter(shares), ...others.filter((t) => !shares(t))].slice(0, 3);
}

function KnownTool({ tool }) {
  usePageMeta();
  const { addRecent } = useApp();
  const View = getToolView(tool.id);
  useEffect(() => addRecent(tool.id), [tool.id, addRecent]);

  return (
    <>
      <Suspense fallback={<div className={s.loading} aria-busy="true" />}>
        <View />
      </Suspense>
      <ToolGuide tool={tool} />
      <aside className={s.more}>
        <h2>이어서 쓰기 좋은 도구</h2>
        <ul>
          {related(tool).map((t) => {
            const Icon = TOOL_ICONS[t.id];
            return (
              <li key={t.id}>
                <Link to={`/tools/${t.id}`}>
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  {t.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
}

export default function ToolPage() {
  const tool = getTool(useParams().toolId);
  const { hash, key } = useLocation();
  // 같은 도구에서 다른 공유 링크를 열어도 새 설정으로 다시 시작합니다.
  const visit = hasShared(hash) ? key : '';
  return tool ? <KnownTool key={tool.id + visit} tool={tool} /> : <NotFound />;
}
