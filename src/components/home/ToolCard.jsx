import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { getCategory } from '../../data/tools.js';
import { TOOL_ICONS } from '../../data/icons.js';
import { useApp } from '../../hooks/AppContext.jsx';
import Vignette from './Vignette.jsx';
import s from './home.module.css';

export default function ToolCard({ tool }) {
  const { favorites, toggleFavorite } = useApp();
  const fav = favorites.includes(tool.id);
  const Icon = TOOL_ICONS[tool.id];
  return (
    <li className={s.card} data-testid="tool-card">
      <Vignette id={tool.id} />
      <div className={s.cardBody}>
        <Icon size={22} strokeWidth={1.5} className={s.cardIcon} aria-hidden="true" />
        <h3><Link to={`/tools/${tool.id}`}>{tool.name}</Link></h3>
        <p>{tool.description}</p>
        <div className={s.cardFoot}>
          <span className={s.cardCat}>{tool.categories.map((c) => getCategory(c).name).join(', ')}</span>
          <span className={s.open} aria-hidden="true">Open Tool</span>
        </div>
      </div>
      <button
        type="button"
        className={s.star}
        aria-pressed={fav}
        aria-label={`${tool.name} 즐겨찾기`}
        title={fav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        onClick={() => toggleFavorite(tool.id)}
      >
        <Star size={18} strokeWidth={1.75} fill={fav ? 'var(--accent)' : 'none'} />
      </button>
    </li>
  );
}
