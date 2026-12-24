// LocalStorage는 시크릿 모드나 용량 초과로 실패할 수 있어 항상 감싸서 씁니다.
const PREFIX = 'form-color:';
const HEX = /^#[0-9A-F]{6}$/;

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* 저장하지 못해도 도구는 계속 작동합니다. */
  }
}

export function clearAll() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* 무시 */
  }
}

/** 저장값의 모양이 기본값과 같은지 재귀적으로 확인합니다. 색상은 HEX 형식까지 봅니다. */
export function sameShape(value, sample) {
  if (Array.isArray(sample)) {
    return (
      Array.isArray(value) &&
      (!sample.length || (value.length > 0 && value.every((v) => sameShape(v, sample[0]))))
    );
  }
  if (sample && typeof sample === 'object') {
    return (
      !!value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(sample).every((k) => sameShape(value[k], sample[k]))
    );
  }
  if (typeof sample === 'string' && HEX.test(sample)) return typeof value === 'string' && HEX.test(value);
  return typeof value === typeof sample && (typeof value !== 'number' || Number.isFinite(value));
}

/** 저장된 설정 중 모양이 맞는 항목만 기본값 위에 덮어씁니다. */
export function mergeSaved(defaults, saved) {
  if (!saved || typeof saved !== 'object') return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (key in saved && sameShape(saved[key], defaults[key])) out[key] = saved[key];
  }
  return out;
}
