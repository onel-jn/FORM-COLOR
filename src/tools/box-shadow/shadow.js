import { rgba } from '../../lib/color.js';
import { pick, randInt } from '../../lib/random.js';

export const MAX_LAYERS = 6;

export const layerCss = (l) =>
  `${l.inset ? 'inset ' : ''}${[l.x, l.y, l.blur, l.spread].map((n) => (n === 0 ? '0' : `${n}px`)).join(' ')} ${rgba(l.color, l.opacity)}`;

export const shadowValue = (layers) => layers.map(layerCss).join(', ');

export const shadowCss = (layers) =>
  layers.length > 1
    ? `box-shadow:\n${layers.map((l) => `  ${layerCss(l)}`).join(',\n')};`
    : `box-shadow: ${layerCss(layers[0])};`;

export function randomLayers(color) {
  const count = randInt(1, 3);
  const x = pick([0, 0, 0, randInt(-14, 14)]);
  return Array.from({ length: count }, (_, i) => {
    const size = randInt(3, 9) * (i * 2 + 1);
    return { x: Math.round(x * (i + 1) * 0.6), y: size, blur: size * randInt(1, 3), spread: -randInt(0, Math.floor(size / 3)), color, opacity: randInt(8, 28), inset: false };
  });
}
