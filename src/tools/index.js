import { lazy } from 'react';

// 도구 화면은 열 때 불러와 첫 화면을 가볍게 유지합니다.
export const TOOL_VIEWS = {
  'color-palette': lazy(() => import('./color-palette/ColorPalette.jsx')),
  'gradient-studio': lazy(() => import('./gradient-studio/GradientStudio.jsx')),
  'font-pairing': lazy(() => import('./font-pairing/FontPairing.jsx')),
  'box-shadow': lazy(() => import('./box-shadow/BoxShadow.jsx')),
  'type-scale': lazy(() => import('./type-scale/TypeScale.jsx')),
  'contrast-checker': lazy(() => import('./contrast-checker/ContrastChecker.jsx')),
  'button-generator': lazy(() => import('./button-generator/ButtonGenerator.jsx')),
  glassmorphism: lazy(() => import('./glassmorphism/Glassmorphism.jsx')),
  'border-radius': lazy(() => import('./border-radius/BorderRadius.jsx')),
  'css-animation': lazy(() => import('./css-animation/CssAnimation.jsx')),
  'spacing-calculator': lazy(() => import('./spacing-calculator/SpacingCalculator.jsx')),
  'placeholder-image': lazy(() => import('./placeholder-image/PlaceholderImage.jsx')),
};
