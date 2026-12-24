import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';
import { AppProvider } from './hooks/AppContext.jsx';
import { preloadTool } from './tools/index.js';

async function start() {
  const toolId = window.location.pathname.match(/\/tools\/([\w-]+)/)?.[1];
  if (toolId) await preloadTool(toolId).catch(() => {});
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppProvider>
          <App />
        </AppProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
start();
