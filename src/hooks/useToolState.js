import { useCallback, useEffect, useState } from 'react';
import { load, mergeSaved, save } from '../lib/storage.js';

/**
 * 도구 설정값을 관리하고 브라우저에 저장합니다.
 * set은 바꿀 항목만 담은 객체, 또는 이전 상태를 받아 그 객체를 돌려주는 함수를 받습니다.
 */
export function useToolState(toolId, defaults) {
  const [state, setState] = useState(() => mergeSaved(defaults, load(`tool:${toolId}`, null)));

  useEffect(() => {
    save(`tool:${toolId}`, state);
  }, [toolId, state]);

  const set = useCallback(
    (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })),
    [],
  );
  const reset = useCallback(() => setState(defaults), [defaults]);
  return [state, set, reset];
}
