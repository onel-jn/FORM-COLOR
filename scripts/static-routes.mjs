// 빌드된 index.html을 주소별 HTML 파일로 복사합니다.
// 정적 호스팅에서도 /tools/contrast-checker 같은 주소가 새로고침 후 바로 열리고,
// 페이지마다 제목과 설명이 들어갑니다.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../src/data/tools.js';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const html = await readFile(join(dist, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const pages = [
  ...TOOLS.map((t) => ({ path: `tools/${t.id}`, title: t.name, desc: t.description })),
  { path: 'about', title: 'About', desc: 'FORM & COLOR 소개' },
  { path: 'privacy', title: 'Privacy Policy', desc: 'FORM & COLOR 개인정보 처리 안내' },
];

for (const { path, title, desc } of pages) {
  const file = join(dist, `${path}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(
    file,
    html
      .replace(/<title>.*?<\/title>/, () => `<title>${esc(title)} | FORM &amp; COLOR</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(desc)),
  );
}
await writeFile(join(dist, '404.html'), html); // GitHub Pages: 모르는 주소도 앱이 처리
console.log(`${pages.length + 1} route files written`);
