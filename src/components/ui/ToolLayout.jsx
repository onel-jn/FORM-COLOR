import { RotateCcw, Shuffle, Star } from 'lucide-react';
import { getCategory, getTool } from '../../data/tools.js';
import { useApp } from '../../hooks/AppContext.jsx';
import Button from './Button.jsx';
import CodeBlock from './CodeBlock.jsx';
import s from './toolLayout.module.css';

/**
 * 모든 도구가 함께 쓰는 화면 틀.
 * PC: 왼쪽 설정 / 오른쪽 미리보기와 코드. 모바일: 세로 배치.
 * pin을 켜면 모바일에서 설정을 만지는 동안 미리보기가 화면 아래에 붙어 있습니다.
 */
export default function ToolLayout({ toolId, controls, preview, previewLabel = 'Preview', previewAction, code, onReset, onRandom, randomLabel = 'Random', actions, pin = false, children }) {
  const tool = getTool(toolId);
  const { favorites, toggleFavorite, notify } = useApp();
  const fav = favorites.includes(toolId);

  return (
    <article className={s.tool}>
      <header className={s.head}>
        <div>
          <h1>{tool.name}</h1>
          <p>
            {tool.description} <span className={s.cats}>{tool.categories.map((c) => getCategory(c).name).join(', ')}</span>
          </p>
        </div>
        <Button aria-pressed={fav} onClick={() => toggleFavorite(toolId)} className={s.fav}>
          <Star size={18} strokeWidth={1.75} fill={fav ? 'var(--accent)' : 'none'} aria-hidden="true" />
          즐겨찾기
        </Button>
      </header>

      <div className={s.workspace}>
        <div className={s.controls}>{controls}</div>
        <div className={s.output}>
          <section className={s.preview} data-pin={pin} aria-label="미리보기">
            <div className={s.previewBar}>
              <h2>{previewLabel}</h2>
              <div className={s.previewActions}>
                {previewAction}
                {onRandom && <Button size="small" variant="ghost" icon={Shuffle} onClick={onRandom}>{randomLabel}</Button>}
                <Button
                  size="small"
                  variant="ghost"
                  icon={RotateCcw}
                  onClick={() => {
                    onReset();
                    notify('기본값으로 되돌렸습니다.');
                  }}
                >
                  Reset
                </Button>
              </div>
            </div>
            <div className={s.stage} data-testid="stage">{preview}</div>
          </section>
          {actions && <div className={s.actions}>{actions}</div>}
          {children}
          {code && <CodeBlock tabs={code} />}
        </div>
      </div>
    </article>
  );
}
