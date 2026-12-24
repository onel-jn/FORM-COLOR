import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages는 /저장소이름/ 아래에서 열리므로 배포 워크플로가 BASE_PATH를 넘겨 줍니다.
// Vercel이나 로컬에서는 '/'를 그대로 씁니다.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');

export default defineConfig({
  base,
  plugins: [react()],
  test: { include: ['src/**/*.test.js'] },
});
