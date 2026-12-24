import { lazy } from 'react';

// 도구 화면은 열 때 불러와 첫 화면을 가볍게 유지합니다.
const LOADERS = {
  'color-palette': () => import('./color-palette/ColorPalette.jsx'),
  'gradient-studio': () => import('./gradient-studio/GradientStudio.jsx'),
  'font-pairing': () => import('./font-pairing/FontPairing.jsx'),
  'box-shadow': () => import('./box-shadow/BoxShadow.jsx'),
  'type-scale': () => import('./type-scale/TypeScale.jsx'),
  'contrast-checker': () => import('./contrast-checker/ContrastChecker.jsx'),
  'button-generator': () => import('./button-generator/ButtonGenerator.jsx'),
  glassmorphism: () => import('./glassmorphism/Glassmorphism.jsx'),
  'border-radius': () => import('./border-radius/BorderRadius.jsx'),
  'css-animation': () => import('./css-animation/CssAnimation.jsx'),
  'spacing-calculator': () => import('./spacing-calculator/SpacingCalculator.jsx'),
  'placeholder-image': () => import('./placeholder-image/PlaceholderImage.jsx'),
  'og-image': () => import('./og-image/OgImage.jsx'),
  'heading-checker': () => import('./heading-checker/HeadingChecker.jsx'),
  'faq-generator': () => import('./faq-generator/FaqGenerator.jsx'),
  'fluid-type': () => import('./fluid-type/FluidType.jsx'),
  'flex-grid': () => import('./flex-grid/FlexGrid.jsx'),
  'favicon-generator': () => import('./favicon-generator/FaviconGenerator.jsx'),
};

const loaded = {};
const lazyViews = Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazy(load)]));

/** 첫 화면을 그리기 전에 미리 불러오면, 빌드 때 넣어 둔 본문이 깜빡이지 않고 이어집니다. */
export async function preloadTool(id) {
  if (Object.hasOwn(LOADERS, id)) loaded[id] = (await LOADERS[id]()).default;
}
export const getToolView = (id) => loaded[id] ?? lazyViews[id];
