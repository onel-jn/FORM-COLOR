import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getCategory, searchTools } from '../../data/tools.js';
import { TOOL_ICONS } from '../../data/icons.js';
import s from './search.module.css';

/** 검색창과 결과 목록. 히어로(펼침 목록)와 검색 창(항상 보임)에서 함께 씁니다. */
export default function ToolSearch({ variant = 'dropdown', onDone, autoFocus }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();
  const id = useId();
  const results = searchTools(query);
  const open = variant === 'panel' || (focused && query.trim() !== '');

  const go = (tool) => {
    if (!tool) return;
    setQuery('');
    onDone?.();
    navigate(`/tools/${tool.id}`);
  };

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중에는 무시
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.length) return;
      const next = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape' && variant === 'dropdown') {
      setQuery('');
    }
  };

  return (
    <div className={s.search} data-variant={variant}>
      <div className={s.field}>
        <Search size={20} strokeWidth={1.75} aria-hidden="true" />
        <input
          type="text"
          role="combobox"
          aria-label="도구 검색"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && results.length ? `${id}-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="도구 검색 (예: 그림자, gradient)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
        />
      </div>
      {open && (
        <div className={s.results}>
          <ul id={`${id}-list`} role="listbox" aria-label="검색 결과">
            {results.map((tool, i) => {
              const Icon = TOOL_ICONS[tool.id];
              return (
                <li
                  key={tool.id}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(tool)}
                >
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{tool.name}</span>
                  <small>{getCategory(tool.categories[0]).name}</small>
                </li>
              );
            })}
          </ul>
          {!results.length && (
            <p className={s.empty} role="status">
              ‘{query}’에 맞는 도구가 없습니다. ‘색상’이나 ‘버튼’처럼 짧은 단어로 찾아보세요.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
