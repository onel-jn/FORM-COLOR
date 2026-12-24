import { useState } from 'react';
import { Play, Square } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import { Group, Presets, Segmented, Select, Slider, Toggle } from '../../components/ui/Fields.jsx';
import ToolLayout from '../../components/ui/ToolLayout.jsx';
import { useToolState } from '../../hooks/useToolState.js';
import { pick, randInt } from '../../lib/random.js';
import { DIRECTIONS, EASINGS, EFFECTS, animationCss, animationValue, keyframesCss } from './animation.js';
import s from './animation.module.css';

const DEFAULTS = {
  effect: 'slide', from: 'bottom', distance: 80, scaleFrom: 0.6, degrees: 360, height: 90,
  duration: 0.8, delay: 0, infinite: false, count: 1, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', direction: 'normal',
};
const isValid = (st) =>
  EFFECTS.some((e) => e.value === st.effect) && EASINGS.includes(st.easing) &&
  DIRECTIONS.includes(st.direction) && ['left', 'right', 'top', 'bottom'].includes(st.from);
const PRESETS = [
  { name: '부드럽게 등장', value: { effect: 'slide', from: 'bottom', distance: 40, duration: 0.6, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' } },
  { name: '톡 튀어나오기', value: { effect: 'scale', scaleFrom: 0.5, duration: 0.5, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' } },
  { name: '깜빡임', value: { effect: 'fade-in', duration: 0.9, infinite: true, direction: 'alternate', easing: 'ease-in-out' } },
  { name: '로딩 회전', value: { effect: 'rotate', degrees: 360, duration: 1, infinite: true, easing: 'linear' } },
  { name: '시선 끌기', value: { effect: 'bounce', height: 40, duration: 1.2, infinite: true, easing: 'ease-out' } },
  { name: '사라지기', value: { effect: 'fade-out', duration: 0.4, easing: 'ease-in' } },
];
const DIRECTION_HINT = {
  normal: '처음에서 끝으로 재생합니다.', reverse: '끝에서 처음으로 거꾸로 재생합니다.',
  alternate: '갔다가 되돌아오기를 반복합니다. 2회 이상 반복할 때 보입니다.', 'alternate-reverse': '거꾸로 시작해 번갈아 재생합니다.',
};

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function CssAnimation() {
  const [st, set, reset, share] = useToolState('css-animation', DEFAULTS, isValid);
  const [run, setRun] = useState(() => (reduced() ? 0 : 1)); // 0이면 정지, 바뀔 때마다 처음부터 재생
  const [ended, setEnded] = useState(false);
  const playing = run > 0 && !ended;

  const play = () => {
    setEnded(false);
    setRun((r) => Math.abs(r) + 1);
  };
  const stop = () => {
    setEnded(false);
    setRun(0);
  };
  // 값을 바꾸면 바뀐 움직임을 바로 다시 보여 줍니다. 사용자가 정지했다면 그대로 둡니다.
  const change = (patch) => {
    set(patch);
    if (run > 0) play();
  };

  return (
    <ToolLayout
      toolId="css-animation"
      share={share}
      pin
      onReset={() => { reset(); play(); }}
      onRandom={() => {
        set({
          effect: pick(EFFECTS).value, from: pick(['left', 'right', 'top', 'bottom']), distance: randInt(3, 14) * 10,
          scaleFrom: pick([0, 0.3, 0.6, 1.4]), degrees: pick([90, 180, 360, -360]), duration: randInt(3, 16) / 10,
          easing: pick(EASINGS), infinite: false, count: 1, delay: 0, direction: 'normal',
        });
        play();
      }}
      controls={
        <>
          <Presets
            items={PRESETS}
            onSelect={(p) => { set({ ...DEFAULTS, ...p.value }); play(); }}
            isActive={(p) => Object.entries({ ...DEFAULTS, ...p.value }).every(([k, v]) => st[k] === v)}
          />
          <Group title="효과">
            <Select label="종류" value={st.effect} options={EFFECTS} onChange={(effect) => change({ effect })} />
            {st.effect === 'slide' && (
              <>
                <Segmented label="시작 위치" value={st.from} onChange={(from) => change({ from })}
                  options={[{ value: 'left', label: '왼쪽' }, { value: 'right', label: '오른쪽' }, { value: 'top', label: '위' }, { value: 'bottom', label: '아래' }]} />
                <Slider label="이동 거리" max={300} value={st.distance} onChange={(distance) => change({ distance })} />
              </>
            )}
            {st.effect === 'scale' && <Slider label="시작 크기" max={2} step={0.05} unit="배" value={st.scaleFrom} onChange={(scaleFrom) => change({ scaleFrom })} />}
            {st.effect === 'rotate' && <Slider label="회전 각도" min={-720} max={720} step={15} unit="°" value={st.degrees} onChange={(degrees) => change({ degrees })} />}
            {st.effect === 'bounce' && <Slider label="튀는 높이" min={10} max={200} value={st.height} onChange={(height) => change({ height })} />}
          </Group>
          <Group title="시간">
            <Slider label="Duration" min={0.1} max={5} step={0.1} unit="s" value={st.duration} onChange={(duration) => change({ duration })} hint="한 번 재생하는 데 걸리는 시간입니다." />
            <Slider label="Delay" max={5} step={0.1} unit="s" value={st.delay} onChange={(delay) => change({ delay })} hint="시작하기 전에 기다리는 시간입니다." />
            <Toggle label="무한 반복" checked={st.infinite} onChange={(infinite) => change({ infinite })} />
            {!st.infinite && <Slider label="Iteration Count" min={1} max={10} unit="회" value={st.count} onChange={(count) => change({ count })} />}
          </Group>
          <Group title="재생 방식">
            <Select label="Timing Function" value={st.easing} options={EASINGS.map((e) => ({ value: e, label: e }))} onChange={(easing) => change({ easing })} hint="움직임이 빨라지고 느려지는 방식입니다." />
            <Select label="Direction" value={st.direction} options={DIRECTIONS.map((d) => ({ value: d, label: d }))} onChange={(direction) => change({ direction })} hint={DIRECTION_HINT[st.direction]} />
          </Group>
        </>
      }
      previewAction={
        <>
          <Button size="small" variant="ghost" icon={Play} onClick={play}>{playing ? '처음부터' : '재생'}</Button>
          <Button size="small" variant="ghost" icon={Square} disabled={run === 0} onClick={stop}>정지</Button>
        </>
      }
      preview={
        <div className={s.stage}>
          <style>{keyframesCss(st, 'fc-demo')}</style>
          <div
            key={run}
            data-motion
            data-testid="result"
            className={s.target}
            style={{ animation: run > 0 ? animationValue(st, 'fc-demo') : 'none' }}
            onAnimationEnd={() => setEnded(true)}
          >
            <i />
          </div>
        </div>
      }
      code={[{ label: 'CSS', code: animationCss(st) }]}
    />
  );
}
