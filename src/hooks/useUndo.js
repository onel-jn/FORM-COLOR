import { useCallback, useEffect, useRef } from 'react';
import { useApp } from './AppContext.jsx';

const LIMIT = 20;

/**
 * 설정을 한꺼번에 바꾸는 동작(Random, Reset 등)에 실행 취소를 붙입니다.
 * share: useToolState의 네 번째 값. 이력을 여기에 두어 한 도구 안에서는 같은 이력을 씁니다.
 * extras: useToolState 밖에서 관리하는 [값, 바꾸는 함수] 목록 (올린 사진, 선택한 레이어 등)
 *
 * run(action, message)의 action이 false를 돌려주면 바뀐 것이 없는 것으로 봅니다.
 */
export function useUndo(share, extras = []) {
  const { notify } = useApp();
  const own = useRef([]);
  const history = share?.history ?? own;

  const undo = useCallback(() => {
    history.current.pop()?.();
    notify('이전 설정으로 돌아왔습니다.', 'ok', history.current.length ? { label: '한 번 더 취소', onClick: undo } : null);
  }, [history, notify]);

  // 다른 도구로 옮기면 이 도구의 실행 취소 버튼은 쓸 수 없으므로 함께 닫습니다.
  useEffect(() => () => notify(null), [notify]);

  return (action, message) => {
    const restoreState = share?.snapshot();
    const before = extras.map(([value, setter]) => () => setter(value));
    if (action() === false) return;
    history.current = [...history.current, () => {
      restoreState?.();
      before.forEach((restore) => restore());
    }].slice(-LIMIT);
    notify(message, 'ok', { label: '실행 취소', onClick: undo });
  };
}
