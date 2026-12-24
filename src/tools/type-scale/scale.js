export const RATIOS = [
  { value: 1.067, label: 'Minor Second' }, { value: 1.125, label: 'Major Second' }, { value: 1.2, label: 'Minor Third' },
  { value: 1.25, label: 'Major Third' }, { value: 1.333, label: 'Perfect Fourth' }, { value: 1.414, label: 'Augmented Fourth' },
  { value: 1.5, label: 'Perfect Fifth' }, { value: 1.618, label: 'Golden Ratio' },
];

// H6은 본문과 같은 크기, 한 단계 오를 때마다 비율을 곱합니다.
const STEPS = [['h1', 'Heading 1', 5], ['h2', 'Heading 2', 4], ['h3', 'Heading 3', 3], ['h4', 'Heading 4', 2], ['h5', 'Heading 5', 1], ['h6', 'Heading 6', 0], ['body', 'Body', 0], ['small', 'Small', -1]];

export function buildScale({ base, ratio, headingWeight, bodyWeight }) {
  return STEPS.map(([id, name, step]) => {
    const px = base * ratio ** step;
    const heading = id.startsWith('h');
    return {
      id, name,
      px: +px.toFixed(2),
      rem: +(px / 16).toFixed(3),
      weight: heading ? headingWeight : bodyWeight,
      line: heading ? (px >= 40 ? 1.1 : px >= 24 ? 1.25 : 1.4) : 1.6,
    };
  });
}

export const scaleVars = (scale) =>
  `:root {\n${scale.map((x) => `  --text-${x.id}: ${x.rem}rem; /* ${x.px}px */`).join('\n')}\n\n  --weight-heading: ${scale[0].weight};\n  --weight-body: ${scale[6].weight};\n}`;

export const scaleRules = (scale) =>
  `${scaleVars(scale)}\n\n${scale
    .map((x) => `${x.id} {\n  font-size: var(--text-${x.id});\n  font-weight: var(--weight-${x.id.startsWith('h') ? 'heading' : 'body'});\n  line-height: ${x.line};\n}`)
    .join('\n\n')}`;
