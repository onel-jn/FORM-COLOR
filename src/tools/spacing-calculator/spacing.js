export const SYSTEMS = [
  { name: '4px 시스템', base: 4, steps: [1, 2, 3, 4, 6, 8, 12, 16] },
  { name: '8px 시스템', base: 8, steps: [0.5, 1, 2, 3, 4, 6, 8, 12] },
  { name: '촘촘한 UI', base: 4, steps: [0.5, 1, 1.5, 2, 3, 4, 5, 6] },
  { name: '넉넉한 랜딩', base: 8, steps: [1, 2, 3, 5, 8, 12, 16, 20] },
];
export const MAX_STEPS = 12;

export const toRem = (px, root) => +(px / root).toFixed(4);
export const toPx = (rem, root) => +(rem * root).toFixed(3);

/** '1, 2, 3.5' → { steps } 또는 { error } */
export function parseSteps(text) {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (!parts.length) return { error: '배수를 하나 이상 입력해 주세요.' };
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n) || n <= 0 || n > 64)) return { error: '0보다 크고 64 이하인 숫자를 쉼표로 구분해 주세요.' };
  const steps = [...new Set(nums)].sort((a, b) => a - b);
  if (steps.length > MAX_STEPS) return { error: `단계는 ${MAX_STEPS}개까지 만들 수 있습니다.` };
  return { steps };
}

export const buildSpacing = ({ base, steps, root }) =>
  steps.map((k, i) => ({ id: i + 1, k, px: +(base * k).toFixed(3), rem: toRem(base * k, root) }));

export const spacingVars = (list, unit) =>
  `:root {\n${list.map((x) => `  --space-${x.id}: ${unit === 'px' ? `${x.px}px` : `${x.rem}rem`};${unit === 'px' ? '' : ` /* ${x.px}px */`}`).join('\n')}\n}`;

export const layoutCss = (u) =>
  `.section {\n  margin-block: var(--space-${u.margin});\n}\n\n.card-list {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: var(--space-${u.gap});\n}\n\n.card {\n  padding: var(--space-${u.padY}) var(--space-${u.padX});\n}`;
