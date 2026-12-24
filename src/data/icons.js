import {
  AppWindow, Blend, CaseSensitive, Contrast, Heading, Image, LayoutGrid, Layers, MessageCircleQuestion, MousePointerClick, Palette, Play, Scaling, Ruler, Share2, Sparkles, Squircle, Type,
} from 'lucide-react';

export const TOOL_ICONS = {
  'color-palette': Palette,
  'gradient-studio': Blend,
  'font-pairing': CaseSensitive,
  'box-shadow': Layers,
  'type-scale': Type,
  'contrast-checker': Contrast,
  'button-generator': MousePointerClick,
  glassmorphism: Sparkles,
  'border-radius': Squircle,
  'css-animation': Play,
  'spacing-calculator': Ruler,
  'placeholder-image': Image,
  'og-image': Share2,
  'heading-checker': Heading,
  'fluid-type': Scaling,
  'flex-grid': LayoutGrid,
  'favicon-generator': AppWindow,
  'faq-generator': MessageCircleQuestion,
};
