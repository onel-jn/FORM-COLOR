const FAMILY = '"Pretendard Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FAMILY}`;

/** 단어 단위로 줄을 나누고, 한 단어가 너무 길면 글자 단위로 자릅니다. */
export function wrap(measure, text, max) {
  const lines = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= max) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const ch of word) {
        if (line && measure(line + ch) > max) {
          lines.push(line);
          line = '';
        }
        line += ch;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

const clip = (lines, max) => (lines.length <= max ? lines : [...lines.slice(0, max - 1), `${lines[max - 1].replace(/.$/u, '')}…`]);

function cover(ctx, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height);
  const [sw, sh] = [w / k, h / k];
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

export async function drawOg(canvas, st, { w, h }, photo, isCurrent) {
  const title = st.title.trim() || '페이지 제목';
  const sub = st.showDescription ? st.description.trim() : '';
  // 한글 폰트는 쓰는 글자만 나눠 받으므로, 그릴 글자를 알려 주고 기다립니다.
  await Promise.all([st.weight, 500].map((x) => document.fonts.load(`${x} 40px "Pretendard Variable"`, title + sub + st.siteName))).catch(() => {});
  if (!isCurrent()) return false;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const u = Math.min(w / 1200, h / 600);
  const pad = 72 * u;
  let box = { x: pad, y: pad, w: w - pad * 2, h: h - pad * 2 };
  const { layout } = st;

  ctx.fillStyle = layout === 'frame' ? st.accent : st.bg;
  ctx.fillRect(0, 0, w, h);
  if (layout === 'split') {
    const px = Math.round(w * 0.62);
    ctx.fillStyle = st.accent;
    ctx.fillRect(px, 0, w - px, h);
    if (photo) cover(ctx, photo, px, 0, w - px, h);
    box.w = px - pad * 2;
  } else {
    const m = layout === 'frame' ? 30 * u : 0;
    ctx.fillStyle = st.bg;
    ctx.fillRect(m, m, w - m * 2, h - m * 2);
    if (photo) {
      cover(ctx, photo, m, m, w - m * 2, h - m * 2);
      ctx.globalAlpha = st.overlay / 100;
      ctx.fillRect(m, m, w - m * 2, h - m * 2);
      ctx.globalAlpha = 1;
    }
    if (m) box = { x: pad + m / 2, y: pad + m / 2, w: w - pad * 2 - m, h: h - pad * 2 - m };
  }
  if (layout === 'corner') {
    const r = Math.min(w, h) * 0.44;
    ctx.fillStyle = st.accent;
    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.arc(w, 0, r, Math.PI / 2, Math.PI);
    ctx.fill();
  }

  const center = layout === 'center';
  const x = center ? w / 2 : box.x;
  ctx.fillStyle = st.color;
  ctx.textAlign = center ? 'center' : 'left';
  ctx.textBaseline = 'alphabetic';
  const measure = (t) => ctx.measureText(t).width;

  const siteSize = 30 * u;
  const site = st.siteName.trim();
  const subSize = 32 * u;
  ctx.font = font(500, subSize);
  const subLines = sub ? clip(wrap(measure, sub, box.w * (center ? 0.86 : 1)), 2) : [];
  const subH = subLines.length ? subLines.length * subSize * 1.45 + 22 * u : 0;
  const room = box.h - (site ? siteSize * 2.4 : 0) - subH;

  // 제목이 자리에 맞을 때까지 크기를 줄입니다.
  let size = st.titleSize * u;
  let lines;
  for (;;) {
    ctx.font = font(st.weight, size);
    ctx.letterSpacing = `${-size * 0.025}px`;
    lines = wrap(measure, title, box.w * (layout === 'corner' ? 0.8 : 1));
    if (lines.length * size * 1.2 <= room || size <= 24 * u) break;
    size -= 2;
  }
  lines = clip(lines, Math.max(1, Math.floor(room / (size * 1.2))));
  const titleH = lines.length * size * 1.2;

  let y = center ? box.y + (box.h - titleH - subH) / 2 : box.y + box.h - titleH - subH;
  lines.forEach((t) => {
    ctx.fillText(t, x, y + size * 0.95);
    y += size * 1.2;
  });
  ctx.letterSpacing = '0px';
  ctx.font = font(500, subSize);
  ctx.globalAlpha = 0.86;
  y += 22 * u;
  subLines.forEach((t) => {
    ctx.fillText(t, x, y + subSize);
    y += subSize * 1.45;
  });
  ctx.globalAlpha = 1;
  if (site) {
    ctx.font = font(700, siteSize);
    ctx.fillText(clip(wrap(measure, site, box.w * 0.7), 1)[0], x, box.y + siteSize);
  }
  return true;
}
