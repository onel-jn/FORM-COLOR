// 도구 설정을 주소에 담고 다시 읽습니다. 주소의 # 뒤는 서버로 전송되지 않습니다.
const KEY = '#s=';
const LIMITS = { number: 10000, text: 2000, list: 24, link: 100000 };

const toBase64Url = (text) => {
  let bin = '';
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromBase64Url = (code) => {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/** 링크는 누구나 고칠 수 있으므로, 화면을 멈추게 할 만큼 큰 값은 받지 않습니다. */
function reasonable(v) {
  if (typeof v === 'number') return Math.abs(v) <= LIMITS.number;
  if (typeof v === 'string') return v.length <= LIMITS.text;
  if (Array.isArray(v)) return v.length <= LIMITS.list && v.every(reasonable);
  if (v && typeof v === 'object') return Object.values(v).every(reasonable);
  return typeof v === 'boolean';
}

export const hasShared = (hash) => hash.startsWith(KEY);
export const encodeState = (state) => KEY + toBase64Url(JSON.stringify(state));

/** 올바르지 않은 링크면 null */
export function decodeState(hash) {
  if (!hasShared(hash) || hash.length > LIMITS.link) return null;
  try {
    const data = JSON.parse(fromBase64Url(hash.slice(KEY.length)));
    return data && typeof data === 'object' && !Array.isArray(data) && reasonable(data) ? data : null;
  } catch {
    return null;
  }
}
