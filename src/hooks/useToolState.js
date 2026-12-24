import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { decodeState, encodeState, hasShared } from '../lib/share.js';
import { load, mergeSaved, save } from '../lib/storage.js';

/** 처음 보여 줄 설정을 정합니다. 우선순위: 공유 링크 > 다른 도구에서 가져온 색 > 저장된 설정 */
function start(toolId, defaults, isValid, location) {
  const ok = (st) => !isValid || isValid(st);
  const saved = mergeSaved(defaults, load(`tool:${toolId}`, null));
  const own = ok(saved) ? saved : defaults;

  if (hasShared(location.hash)) {
    const data = decodeState(location.hash);
    const state = data && mergeSaved(defaults, data);
    return state && ok(state) ? { own, state, incoming: 'share' } : { own, state: own, incoming: null, broken: true };
  }
  const patch = location.state?.colors;
  if (patch) {
    const state = mergeSaved(own, patch);
    if (ok(state)) return { own, state, incoming: 'colors' };
  }
  return { own, state: own, incoming: null };
}

/**
 * 도구 설정값을 관리하고 브라우저에 저장합니다.
 * set은 바꿀 항목만 담은 객체, 또는 이전 상태를 받아 그 객체를 돌려주는 함수를 받습니다.
 * isValid는 저장되거나 공유받은 값이 이 도구에서 쓸 수 있는 값인지 확인합니다.
 *
 * 공유 링크나 다른 도구에서 온 설정은 직접 고치기 전까지 저장하지 않아, 원래 설정으로 돌아갈 수 있습니다.
 */
export function useToolState(toolId, defaults, isValid) {
  const location = useLocation();
  const [first] = useState(() => start(toolId, defaults, isValid, location));
  const [state, setState] = useState(first.state);
  const [incoming, setIncoming] = useState(first.incoming);
  const history = useRef([]); // useUndo가 쓰는 실행 취소 이력

  useEffect(() => {
    if (!incoming) save(`tool:${toolId}`, state);
  }, [toolId, state, incoming]);

  /** 주소에 남은 공유 정보를 지워, 새로고침해도 방금 고친 설정이 유지되게 합니다. */
  const accept = useCallback(() => {
    setIncoming(null);
    if (hasShared(window.location.hash) || window.history.state?.usr?.colors) {
      window.history.replaceState({ ...window.history.state, usr: null }, '', window.location.pathname + window.location.search);
    }
  }, []);

  const set = useCallback(
    (patch) => {
      accept();
      setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
    },
    [accept],
  );
  const reset = useCallback(() => {
    accept();
    setState(defaults);
  }, [accept, defaults]);

  const share = useMemo(
    () => ({
      incoming,
      broken: !!first.broken,
      getUrl: () => window.location.origin + window.location.pathname + encodeState(state),
      restore: () => {
        accept();
        setState(first.own);
      },
      keep: accept,
      history,
      /** 지금 설정을 기억해 두고, 부르면 그대로 되돌리는 함수를 돌려줍니다. */
      snapshot: () => () => {
        // 공유받은 설정으로 돌아갈 때는 저장된 내 설정도 원래대로 돌려놓습니다.
        if (incoming) save(`tool:${toolId}`, first.own);
        setState(state);
        setIncoming(incoming);
      },
    }),
    [toolId, incoming, state, first, accept],
  );
  return [state, set, reset, share];
}
