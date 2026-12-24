import { concat } from '../../lib/zip.js';
import { escapeHtml } from '../../lib/html.js';

export const FONTS = [
  { value: 'sans', label: '고딕', css: '"Pretendard Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif' },
  { value: 'serif', label: '세리프', css: 'Georgia, "Times New Roman", AppleMyungjo, Batang, serif' },
  { value: 'mono', label: '고정폭', css: 'ui-monospace, Menlo, Consolas, monospace' },
];
export const SHAPES = [{ value: 'square', label: '사각' }, { value: 'rounded', label: '둥근' }, { value: 'circle', label: '원' }];

/** 화면에 보이는 글자 단위로 자릅니다. 합쳐진 이모지도 한 글자로 셉니다. */
export function firstChars(text, n = 2) {
  const t = text.trim();
  if (typeof Intl !== 'undefined' && Intl.Segmenter) return [...new Intl.Segmenter().segment(t)].slice(0, n).map((x) => x.segment).join('');
  return [...t].slice(0, n).join('');
}

/** PNG 여러 장을 favicon.ico 하나로 묶습니다. images: [{ size, data }] */
export function makeIco(images) {
  const head = new DataView(new ArrayBuffer(6 + images.length * 16));
  head.setUint16(2, 1, true);
  head.setUint16(4, images.length, true);
  let offset = head.byteLength;
  images.forEach(({ size, data }, i) => {
    const p = 6 + i * 16;
    head.setUint8(p, size >= 256 ? 0 : size);
    head.setUint8(p + 1, size >= 256 ? 0 : size);
    head.setUint16(p + 4, 1, true);
    head.setUint16(p + 6, 32, true);
    head.setUint32(p + 8, data.length, true);
    head.setUint32(p + 12, offset, true);
    offset += data.length;
  });
  return concat([new Uint8Array(head.buffer), ...images.map((x) => x.data)]);
}

/** '/form' 'form/' '' → '/form/' '/form/' '/' */
export const cleanPath = (path) => `/${path.trim().replace(/[^\w\-./~]/g, '')}/`.replace(/\/{2,}/g, '/');

export function faviconHtml({ path, bg }) {
  const p = escapeHtml(cleanPath(path));
  return [
    `<link rel="icon" href="${p}favicon.ico" sizes="48x48">`,
    `<link rel="icon" type="image/png" sizes="192x192" href="${p}icon-192.png">`,
    `<link rel="apple-touch-icon" href="${p}apple-touch-icon.png">`,
    `<link rel="manifest" href="${p}site.webmanifest">`,
    `<meta name="theme-color" content="${bg}">`,
  ].join('\n');
}

export function manifest({ siteName, path, bg }) {
  const p = cleanPath(path);
  const name = siteName.trim() || 'My site';
  return JSON.stringify({
    name, short_name: name, start_url: p, display: 'browser', background_color: bg, theme_color: bg,
    icons: [192, 512].map((n) => ({ src: `${p}icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
  }, null, 2);
}

function clipShape(ctx, size, shape) {
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  else ctx.roundRect(0, 0, size, size, shape === 'rounded' ? size * 0.22 : 0);
  ctx.clip();
}

/** full이면 모서리를 자르지 않습니다. iPhone은 아이콘 모서리를 스스로 둥글게 자릅니다. */
export function drawIcon(canvas, st, size, image, full = false) {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (!full) clipShape(ctx, size, st.shape);
  ctx.fillStyle = st.bg;
  ctx.fillRect(0, 0, size, size);

  if (st.mode === 'image' && image) {
    const k = (size * st.imageScale) / 100 / Math.max(image.width, image.height);
    let source = image;
    let [w, h] = [image.width, image.height];
    // 한 번에 크게 줄이면 거칠어지므로 절반씩 줄입니다.
    while (w > image.width * k * 2 && w > 2 && h > 2) {
      const step = document.createElement('canvas');
      step.width = Math.max(1, Math.round(w / 2));
      step.height = Math.max(1, Math.round(h / 2));
      const c = step.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(source, 0, 0, step.width, step.height);
      source = step;
      [w, h] = [step.width, step.height];
    }
    const [dw, dh] = [image.width * k, image.height * k];
    ctx.drawImage(source, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return;
  }

  const text = firstChars(st.text) || 'A';
  const family = (FONTS.find((f) => f.value === st.font) ?? FONTS[0]).css;
  let px = (size * st.fontScale) / 100;
  const setFont = () => { ctx.font = `${st.weight} ${px}px ${family}`; };
  setFont();
  const max = size * (st.shape === 'circle' ? 0.8 : 0.9);
  const width = ctx.measureText(text).width;
  if (width > max) {
    px *= max / width;
    setFont();
  }
  ctx.fillStyle = st.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // 글꼴의 줄 높이가 아니라 실제로 그려지는 영역을 가운데에 맞춥니다.
  const m = ctx.measureText(text);
  const x = (size - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft)) / 2;
  const y = (size + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, x, y);
}
