import { Link } from 'react-router-dom';
import { getTool } from '../../data/tools.js';
import { TOOL_ICONS } from '../../data/icons.js';
import ToolSearch from '../ui/ToolSearch.jsx';
import SpecimenBoard from './SpecimenBoard.jsx';
import s from './home.module.css';

const SHORTCUTS = [
  ['color-palette', 'Palette'],
  ['gradient-studio', 'Gradient'],
  ['box-shadow', 'Shadow'],
  ['contrast-checker', 'Contrast'],
];

export default function Hero() {
  return (
    <section className={s.hero}>
      <div className={s.heroText}>
        <h1>Design tools for your creative workflow.</h1>
        <p>Everything you need to explore colors, create styles and generate clean CSS. All in one place.</p>
        <ToolSearch />
        <ul className={s.shortcuts} aria-label="주요 도구">
          {SHORTCUTS.map(([id, label]) => {
            const Icon = TOOL_ICONS[id];
            return (
              <li key={id}>
                <Link to={`/tools/${id}`} title={getTool(id).name}>
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <SpecimenBoard />
    </section>
  );
}
