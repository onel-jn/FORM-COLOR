import { useEffect } from 'react';
import { Link2, RotateCcw, Shuffle, Star } from 'lucide-react';
import { getCategory, getTool } from '../../data/tools.js';
import { useApp } from '../../hooks/AppContext.jsx';
import { useUndo } from '../../hooks/useUndo.js';
import Button from './Button.jsx';
import CodeBlock from './CodeBlock.jsx';
import s from './toolLayout.module.css';

/**
 * 모든 도구가 함께 쓰는 화면 틀.
 * PC: 왼쪽 설정 / 오른쪽 미리보기와 코드. 모바일: 세로 배치.
 * pin을 켜면 모바일에서 설정을 만지는 동안 미리보기가 화면 아래에 붙어 있습니다.
 * 미리보기가 길면 pin="scroll"로 그 안에서 스크롤되게 합니다.
 * extras는 실행 취소 때 함께 되돌릴 [값, 바꾸는 함수] 목록입니다.
 */
export default function ToolLayout({ toolId, share, controls, preview, previewLabel = 'Preview', previewAction, code, onReset, onRandom, randomLabel = 'Random', actions, pin = false, extras, children }) {
  const tool = getTool(toolId);
  const { favorites, toggleFavorite, notify, copy } = useApp();
  const run = useUndo(share, extras);
  const fav = favorites.includes(toolId);

  const broken = share?.broken;
  useEffect(() => {
    if (broken) notify('공유 링크를 읽지 못해 내 설정으로 열었습니다.', 'error');
  }, [broken, notify]);

  const copyLink = async () => {
    const url = share.getUrl();
    if ((await copy(url, '공유 링크')) && url.length > 4000) notify('링크를 복사했습니다. 내용이 길어 일부 메신저에서는 잘릴 수 있습니다.');
  };

  return (
    <article className={s.tool}>
      <header className={s.head}>
        <div>
          <h1>{tool.name}</h1>
          <p>
            {tool.description} <span className={s.cats}>{tool.categories.map((c) => getCategory(c).name).join(', ')}</span>
          </p>
        </div>
        <div className={s.headActions}>
          {share && <Button icon={Link2} onClick={copyLink} title="지금 설정이 담긴 주소를 복사합니다">링크 공유</Button>}
          <Button aria-pressed={fav} onClick={() => toggleFavorite(toolId)}>
            <Star size={18} strokeWidth={1.75} fill={fav ? 'var(--accent)' : 'none'} aria-hidden="true" />
            즐겨찾기
          </Button>
        </div>
      </header>
      {share?.incoming && (
        <div className={s.incoming} role="status">
          <p>
            {share.incoming === 'share' ? '공유받은 설정을 보고 있습니다.' : '이전 도구의 색을 가져왔습니다.'}
            {' '}값을 바꾸면 내 설정으로 저장됩니다.
          </p>
          <Button size="small" onClick={share.keep}>이대로 저장</Button>
          <Button size="small" variant="ghost" onClick={share.restore}>원래 내 설정으로</Button>
        </div>
      )}

      <div className={s.workspace}>
        <div className={s.controls}>{controls}</div>
        <div className={s.output}>
          <section className={s.preview} data-pin={pin} aria-label="미리보기">
            <div className={s.previewBar}>
              <h2>{previewLabel}</h2>
              <div className={s.previewActions}>
                {previewAction}
                {onRandom && <Button size="small" variant="ghost" icon={Shuffle} onClick={() => run(onRandom, '새로운 조합으로 바꿨습니다.')}>{randomLabel}</Button>}
                <Button
                  size="small"
                  variant="ghost"
                  icon={RotateCcw}
                  onClick={() => run(onReset, '기본값으로 되돌렸습니다.')}
                >
                  Reset
                </Button>
              </div>
            </div>
            <div className={s.stage} data-testid="stage" tabIndex={pin === 'scroll' ? 0 : undefined}>{preview}</div>
          </section>
          {actions && <div className={s.actions}>{actions}</div>}
          {children}
          {code && <CodeBlock tabs={code} />}
        </div>
      </div>
    </article>
  );
}
