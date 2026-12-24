// 빌드할 때 각 주소의 본문을 HTML로 만듭니다. 브라우저에서는 쓰지 않습니다.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
import { AppProvider } from './hooks/AppContext.jsx';
import { preloadTool } from './tools/index.js';

export { ROUTES, SITE_NAME, getPage, pageSchema, pageUrl } from './data/seo.js';
export { escapeHtml, jsonForScript } from './lib/html.js';

export async function render(path, base) {
  const toolId = path.match(/^\/tools\/([\w-]+)$/)?.[1];
  if (toolId) await preloadTool(toolId);
  const root = base.replace(/\/$/, '');
  return renderToString(
    <StaticRouter basename={root || '/'} location={root + path}>
      <AppProvider>
        <App />
      </AppProvider>
    </StaticRouter>,
  );
}
